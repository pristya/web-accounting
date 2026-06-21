import { verifyToken } from "../fn/verifyToken";
import { T_UpdateJournals } from "../types/api/T_UpdateJournals";
import { Journal_Entries } from "../types/model/table/Journal_Entries";
import { Journals } from "../types/model/table/Journals";
import { Entry } from "../types/schema/Entry";
import { JournalRes } from "../types/schema/JournalRes";

export const t_UpdateJournals: T_UpdateJournals = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);

  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi payload request body dan path parameter URL
  const { date, nomor_bukti, description, lampiran, referensi, entries } =
    req.body;
  const { id } = req.path;

  // Pastikan record dokumen induk jurnal benar-benar eksis di database
  const journal = await Journals.findOne({ where: { id } });
  if (!journal) {
    throw new Error("Jurnal tidak ditemukan");
  }

  // Update pemetaan data header/induk dokumen jurnal umum
  journal.nomor_bukti = nomor_bukti;
  journal.date = new Date(date);
  journal.description = description || "";
  journal.lampiran = lampiran || "";
  journal.referensi = referensi || "";
  await journal.save();

  // Langkah Destruktif: Bersihkan semua entri baris akun lama (Flush entries)
  await Journal_Entries.delete({ id_journal: journal.id });

  // Langkah Penyisipan: Tambahkan kembali sekumpulan baris entri akun yang baru
  for (const entry of entries as unknown as Entry[]) {
    const newEntry = new Journal_Entries();
    newEntry.id_journal = journal.id;
    newEntry.id_coa = entry.id_coa;
    newEntry.debit = entry.debit;
    newEntry.credit = entry.credit;
    await newEntry.save();
  }

  // Tarik kembali ringkasan rincian entri baru dari database pasca-save
  const updatedEntries = await Journal_Entries.find({
    where: { id_journal: journal.id },
  });

  // Konstruksi objek hasil pemetaan data terformat akhir (Response structuring)
  const result: JournalRes = {
    id: journal.id,
    id_user: journal.id_user as any,
    nomor_bukti: journal.nomor_bukti,
    date: date,
    description: journal.description,
    lampiran: journal.lampiran,
    referensi: journal.referensi,
    entries: entries as any,
  };

  return result;
};
