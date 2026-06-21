import { verifyToken } from "../fn/verifyToken";
import { T_DeleteCoa } from "../types/api/T_DeleteCoa";
import { Coa } from "../types/model/table/Coa";

export const t_DeleteCoa: T_DeleteCoa = async (req, res) => {
  
  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);
  
  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Ekstraksi ID unik COA dari path parameter URL
  const { id } = req.path;
  if (!id) {
    throw new Error("Bad Request: Missing COA ID");
  }

  try {
    // Pencarian entitas COA untuk memastikan record benar-benar eksis sebelum dihapus
    const CoaToDelete = await Coa.findOneBy({ id: Number(id) });
    if (!CoaToDelete) {
      throw new Error("Not Found: COA record does not exist");
    }

    // Eksekusi penghapusan data baris dari PostgreSQL menggunakan TypeORM
    await Coa.remove(CoaToDelete);

    // Mengembalikan data objek COA yang telah berhasil dihapus sebagai response
    return CoaToDelete;
  } catch (error) {
    throw new Error("Gagal menghapus Chart of Account (Coa).");
  }
};
