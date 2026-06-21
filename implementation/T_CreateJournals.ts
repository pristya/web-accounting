import { verifyToken } from "../fn/verifyToken";
import { T_CreateJournals } from "../types/api/T_CreateJournals";
import { Journals } from "../types/model/table/Journals";
import { Journal_Entries } from "../types/model/table/Journal_Entries";
import { Coa } from "../types/model/table/Coa";
import { Entry } from "../types/schema/Entry";
import { JournalRes } from "../types/schema/JournalRes";
import { AppDataSource } from "../data-source";
import { MoreThanOrEqual, LessThan, And, In } from "typeorm";

export const t_CreateJournals: T_CreateJournals = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);
  
  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  const id_user = (token as any).id || token;

  try {
    const { date, description, lampiran, referensi, entries } = req.body;

    // Validasi awal tipe data field utama wajib
    if (!date || !entries) {
      throw new Error("Bad Request: date and entries are required");
    }

    if (typeof entries !== "string") {
      throw new Error("Bad Request: entries must be a string");
    }

    // Transformasi string JSON payload entries ke bentuk runtime Array Object
    let parsedEntries: Entry[] = [];
    try {
      parsedEntries = JSON.parse(entries);
    } catch (e) {
      throw new Error("Bad Request: entries string is not a valid JSON string");
    }

    if (!Array.isArray(parsedEntries) || parsedEntries.length === 0) {
      throw new Error("Bad Request: parsed entries must be a non-empty array");
    }

    // Konversi format penanggalan DD/MM/YYYY menjadi objek Javascript Date
    const parts = date.split("/");
    const isoDateString = `${parts[2]}-${parts[1]}-${parts[0]}`;
    const journalDate = new Date(isoDateString);

    if (isNaN(journalDate.getTime())) {
      throw new Error(
        `Bad Request: Format tanggal tidak valid. Harusnya DD/MM/YYYY, diterima: ${date}`,
      );
    }

    // Validasi Aturan Utama Akuntansi (Keseimbangan Nilas Total Debit & Kredit)
    let totalDebit = 0;
    let totalCredit = 0;
    for (const entry of parsedEntries) {
      if (typeof entry.debit !== "number" || typeof entry.credit !== "number") {
        throw new Error(
          "Bad Request: debit and credit in entries must be numbers",
        );
      }
      totalDebit += entry.debit;
      totalCredit += entry.credit;
    }

    if (totalDebit !== totalCredit) {
      throw new Error("Bad Request: Total debit must equal total credit");
    }
    if (totalDebit === 0) {
      throw new Error(
        "Bad Request: Journal entries cannot have zero total value",
      );
    }

    // Validasi integritas kode akun COA ke dalam database master
    const accountCodesInRequest = [
      ...new Set(parsedEntries.map((e) => e.code_account)),
    ];
    const coaRecords = await Coa.find({
      where: { code_account: In(accountCodesInRequest) },
    });

    if (coaRecords.length !== accountCodesInRequest.length) {
      const foundCodes = new Set(coaRecords.map((acc) => acc.code_account));
      const missingCode = accountCodesInRequest.find(
        (code) => !foundCodes.has(code),
      );
      throw new Error(
        `Bad Request: Account with code_account '${missingCode}' is not found.`,
      );
    }

    // Petakan kode COA ke Primary Key ID-nya
    const coaMap = new Map<string, number>();
    for (const coa of coaRecords) {
      coaMap.set(coa.code_account, coa.id);
    }

    // Blok Transaksi Database Terisolasi dengan Mode SERIALIZABLE
    const savedJournal = await AppDataSource.manager.transaction(
      "SERIALIZABLE",
      async (transactionalEntityManager) => {
        const prefix = "JU";
        const year = journalDate.getFullYear();
        const month = String(journalDate.getMonth() + 1).padStart(2, "0");
        const datePart = `${year}${month}`;

        const firstDayOfMonth = new Date(
          journalDate.getFullYear(),
          journalDate.getMonth(),
          1,
        );
        const firstDayOfNextMonth = new Date(
          journalDate.getFullYear(),
          journalDate.getMonth() + 1,
          1,
        );

        // Kueri jumlah data eksisting guna menentukan nomor urut / sekuensial
        const journalCountInMonth = await transactionalEntityManager.count(
          Journals,
          {
            where: {
              id_user: id_user,
              date: And(
                MoreThanOrEqual(firstDayOfMonth),
                LessThan(firstDayOfNextMonth),
              ),
            },
          },
        );

        const newSequenceNumber = journalCountInMonth + 1;

        if (newSequenceNumber > 9999) {
          throw new Error(
            `Batas nomor bukti (9999) untuk bulan ${month}/${year} telah tercapai.`,
          );
        }

        const sequencePart = String(newSequenceNumber).padStart(4, "0");
        const generatedNomorBukti = `${prefix}-${datePart}-${sequencePart}`;

        // Simpan Header Dokumen Jurnal Umum
        const journal = new Journals();
        journal.id_user = id_user;
        journal.date = journalDate;
        journal.description = description;
        journal.referensi = referensi;
        journal.lampiran = lampiran;
        journal.nomor_bukti = generatedNomorBukti;

        await transactionalEntityManager.save(journal);

        const entriesWithCoaId: Entry[] = [];

        // Simpan Detail Baris Akun Pembentuk Jurnal (Journal Entries)
        for (const entry of parsedEntries) {
          const coaId = coaMap.get(entry.code_account);

          if (!coaId) {
            throw new Error(
              `Internal Error: Gagal memetakan code_account ${entry.code_account}`,
            );
          }

          const journalEntry = new Journal_Entries();
          journalEntry.id_journal = journal.id;
          journalEntry.id_coa = coaId;
          journalEntry.credit = entry.credit;
          journalEntry.debit = entry.debit;

          await transactionalEntityManager.save(journalEntry);

          // Masukkan ke array penampung response bentuk asli objek
          entriesWithCoaId.push({
            id_coa: coaId,
            code_account: entry.code_account,
            debit: entry.debit,
            credit: entry.credit,
          });
        }

        return { journal, entriesWithCoaId };
      },
    );

    // Pemformatan ulang struktur representasi response tanggal
    const d = savedJournal.journal.date;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const yearFmt = d.getFullYear();
    const formattedDate = `${day}/${month}/${yearFmt}`;

    // Penyusunan Response JSON Terstruktur Akhir (entries berupa array asli objek)
    const response: JournalRes = {
      id: savedJournal.journal.id,
      id_user: String(savedJournal.journal.id_user),
      date: formattedDate,
      description: savedJournal.journal.description || "",
      referensi: savedJournal.journal.referensi || "",
      lampiran: savedJournal.journal.lampiran || "",
      nomor_bukti: savedJournal.journal.nomor_bukti,
      entries: savedJournal.entriesWithCoaId,
    };

    return response as any;
  } catch (error) {
    console.error(error);
    throw new Error(
      "Gagal membuat jurnal baru." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};