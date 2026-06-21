import { verifyToken } from "../fn/verifyToken";
import { T_GetCoaList } from "../types/api/T_GetCoaList";
import { Coa } from "../types/model/table/Coa";

export const t_GetCoaList: T_GetCoaList = async (req, res) => {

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
  const skip = (parsedPage - 1) * take; // Hitung offset

  try {
    // Eksekusi penarikan sekumpulan kumpulan data COA dari PostgreSQL via TypeORM
    const coaRecords = await Coa.find({
      take,
      skip,
      order: { id: "DESC" },
    });

    // Mengembalikan array sekumpulan data objek COA (Casting bypass dengan 'as any')
    return coaRecords as any;
  } catch (error) {
    console.error("Error fetching Coa records:", error);
    throw new Error("Gagal mengambil daftar Chart of Account (Coa).");
  }
};
