import { verifyToken } from "../fn/verifyToken";
import { T_UpdateCoa } from "../types/api/T_UpdateCoa";
import { NormalBalance } from "../types/model/enum/NormalBalance";
import { Coa } from "../types/model/table/Coa";

export const t_UpdateCoa: T_UpdateCoa = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);
  
  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi dan pengecekan ketat format data Path Parameter ID
  const id = Number(req.path.id);
  if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
    throw new Error(
      "Bad Request: Invalid ID format. Must be a positive integer.",
    );
  }

  // Validasi keberadaan pembungkus payload 'data' dari Request Body
  const payload = req.body.data;
  if (!payload || Object.keys(payload).length === 0) {
    throw new Error("Bad Request: Missing or empty payload data");
  }

  try {
    // Pastikan record COA yang mau diubah benar-benar eksis di database
    const coaToUpdate = await Coa.findOneBy({ id });
    if (!coaToUpdate) {
      throw new Error("Not Found: COA record with this ID does not exist");
    }

    // Pemetaan perubahan secara kondisional (Patching assignment)
    if (payload.code_account) coaToUpdate.code_account = payload.code_account;
    if (payload.account) coaToUpdate.account = payload.account;
    if (payload.jenis) coaToUpdate.jenis = payload.jenis as any;
    if (payload.normal_balance)
      coaToUpdate.normal_balance = payload.normal_balance as NormalBalance;

    // Eksekusi penyimpanan perubahan ke PostgreSQL via TypeORM
    const updatedCoa = await Coa.save(coaToUpdate);

    // Mengembalikan entitas COA utuh versi terbaru sebagai response sukses
    return updatedCoa;
  } catch (error) {
    throw new Error(
      "Gagal memperbarui Chart of Account (Coa)." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};
