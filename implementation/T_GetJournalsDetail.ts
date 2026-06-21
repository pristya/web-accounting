import { verifyToken } from "../fn/verifyToken";
import { T_GetJournalsDetail } from "../types/api/T_GetJournalsDetail";
import { Journal_Entries } from "../types/model/table/Journal_Entries";
import { Journals } from "../types/model/table/Journals";

export const t_GetJournalsDetail: T_GetJournalsDetail = async (req, res) => {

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
    // Tarik data induk/header Jurnal berdasarkan ID parameter
    const existingJournal = await Journals.findOneBy({
      id: Number(id),
    });

    // Tarik seluruh baris anak yang berelasi di tabel Journal_Entries
    const existingJournal_with_entries = await Journal_Entries.find({
      where: { id_journal: Number(id) },
    });

    // Tempel data entri ke dalam objek memori lokal (jika induk eksis)
    if (existingJournal) {
      (existingJournal as any).entries = existingJournal_with_entries;
    }

    // Validasi integritas keberadaan data entitas pasca-query database
    if (!existingJournal_with_entries) {
      throw new Error("Not Found: Journal entries do not exist");
    }

    if (!existingJournal) {
      throw new Error("Not Found: Journal record does not exist");
    }

    // Restrukturisasi response JSON terformat dengan mapping detail entries array
    return {
      id: existingJournal.id,
      id_user: existingJournal.id_user,
      nomor_bukti: existingJournal.nomor_bukti,
      date: existingJournal.date.toISOString(),
      description: existingJournal.description,
      lampiran: existingJournal.lampiran,
      referensi: existingJournal.referensi,
      entries: existingJournal_with_entries.map((entry) => ({
        id: entry.id,
        id_journal: entry.id_journal,
        id_coa: entry.id_coa,

        // Mapping string fallback jika relasi objek tersemat kosong
        code_account: (entry as any).otm_id_journal
          ? (entry as any).otm_id_journal.code_account
          : "",
        debit: entry.debit,
        credit: entry.credit,
      })),
    } as any;
  } catch (error) {
    throw new Error(
      "Gagal mendapatkan detail jurnal." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};
