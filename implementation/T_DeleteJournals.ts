import { AppDataSource } from "../data-source";
import { verifyToken } from "../fn/verifyToken";
import { T_DeleteJournals } from "../types/api/T_DeleteJournals";
import { Journal_Entries } from "../types/model/table/Journal_Entries";
import { Journals } from "../types/model/table/Journals";

export const t_DeleteJournals: T_DeleteJournals = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);

  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi ID unik Jurnal dari path parameter URL
  const { id } = req.path;
  if (!id) {
    throw new Error("Bad Request: Missing Journal ID");
  }


  try {
    // Pengecekan awal eksistensi data master Jurnal sebelum membuka transaksi database
    const journalToDelete = await Journals.findOneBy({ id: Number(id) });
    if (!journalToDelete) {
      throw new Error("Not Found: Journal record does not exist");
    }

    // Membuka blok Transaksi Database agar proses penghapusan aman (Atomic)
    await AppDataSource.manager.transaction(
      async (transactionalEntityManager) => {
        // Mengunci dan mencari ulang data jurnal di dalam scope transaksi
        const journalToDelete = await transactionalEntityManager.findOne(
          Journals,
          { where: { id } },
        );
        if (!journalToDelete) {
          throw new Error("Not Found: Journal with this ID does not exist");
        }

        // Langkah Pertama: Hapus semua detail anak di tabel Journal_Entries (Cascading manual)
        await transactionalEntityManager.delete(Journal_Entries, {
          id_journal: id,
        });

        // Langkah Kedua: Hapus baris induk utama di tabel Journals
        await transactionalEntityManager.remove(Journals, journalToDelete);
      },
    );

    // Mengembalikan data objek ringkasan dokumen jurnal yang sukses terhapus dengan entries kosong
    return {
      id: journalToDelete.id,
      id_user: journalToDelete.id_user,
      nomor_bukti: journalToDelete.nomor_bukti,
      date: journalToDelete.date.toISOString(),
      description: journalToDelete.description,
      lampiran: journalToDelete.lampiran,
      referensi: journalToDelete.referensi,
      entries: [],
    } as any;
  } catch (error) {
    throw new Error(
      "Gagal menghapus jurnal." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};
