import { verifyToken } from "../fn/verifyToken";
import { T_GetCoaDetail } from "../types/api/T_GetCoaDetail";
import { Coa } from "../types/model/table/Coa";

export const t_GetCoaDetail: T_GetCoaDetail = async (req, res) => {

  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);

  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi ID unik COA dari path parameter URL
  const coaId = req.path.id;
  if (!coaId) {
    throw new Error("Bad Request: Missing Coa ID");
  }

  try {
    // Eksekusi pencarian data master COA tunggal berdasarkan ID
    const detailCoa = await Coa.findOne({
      where: { id: coaId },
    });

    // Validasi hasil pencarian entitas database
    if (!detailCoa) {
      throw new Error(`Coa with id ${coaId} not found`);
    }

    // Mengembalikan objek entitas COA secara utuh sebagai response
    return detailCoa;
  } catch (error) {
    throw new Error(
      "Failed to retrieve Coa details." +
        (error instanceof Error ? " Detail: " + error.message : ""),
    );
  }
};
