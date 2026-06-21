import { FindOptionsWhere } from "typeorm";
import { verifyToken } from "../fn/verifyToken";
import { T_GetJournalsList } from "../types/api/T_GetJournalsList";
import { Coa } from "../types/model/table/Coa";
import { Journal_Entries } from "../types/model/table/Journal_Entries";
import { Journals } from "../types/model/table/Journals";
import { JournalRes } from "../types/schema/JournalRes";

export const t_GetJournalsList: T_GetJournalsList = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);
  
  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi parameter kueri (Query Parameters) untuk kebutuhan pagination
  const { limit, page } = req.query as {
    limit?: number;
    page?: number;
  };

  // Transformasi dan perhitungan nilai offset (take & skip) data database
  const take = limit ? parseInt(limit as unknown as string, 10) : 10;
  const parsedPage = page ? parseInt(page as unknown as string, 10) : 1;
  const skip = (parsedPage - 1) * take;

  try {
    // 4. Tarik koleksi data induk Jurnal dari PostgreSQL via TypeORM
    const JournalsRecords = await Journals.find({
      where: {} as FindOptionsWhere<Journals>,
      take,
      skip,
      order: { date: "DESC" },
    });

    const result: JournalRes[] = [];

    // Lakukan looping kompilasi asinkronus (N+1 Structure) untuk merangkai komponen anak
    for (const journal of JournalsRecords) {
      const entries = await Journal_Entries.find({
        where: { id_journal: journal.id },
        relations: { otm_id_journal: true },
      });

      // Resolusi pemetaan detail code_account dari master tabel COA secara paralel
      const formattedEntries = await Promise.all(
        entries.map(async (entry) => {
          const coa = await Coa.findOne({ where: { id: entry.id_coa } });
          return {
            id_coa: entry.id_coa,
            code_account: coa ? coa.code_account : "",
            debit: entry.debit,
            credit: entry.credit,
          };
        }),
      );

      // Masukkan bundle dokumen utuh yang telah rapi ke penampung lokal memori
      result.push({
        id: journal.id,
        id_user: journal.id_user as any,
        date: journal.date as any,
        description: journal.description || "",
        referensi: journal.referensi || "",
        lampiran: journal.lampiran || "",
        nomor_bukti: journal.nomor_bukti || "",
        entries: formattedEntries,
      });
    }

    // Mengembalikan array sekumpulan objek Jurnal lengkap (Bypass type via 'as any')
    return result as any;
  } catch (error) {
    throw new Error(
      "Gagal mengambil daftar jurnal." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};
