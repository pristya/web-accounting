import { verifyToken } from "../fn/verifyToken";
import { T_CreateCoa } from "../types/api/T_CreateCoa";
import { Jenis } from "../types/model/enum/Jenis";
import { NormalBalance } from "../types/model/enum/NormalBalance";
import { Coa } from "../types/model/table/Coa";

export const t_CreateCoa: T_CreateCoa = async (req, res) => {
  
  // Otorisasi dan validasi autentikasi Bearer token JWT
  const { authorization } = req.headers;
  const token = await verifyToken(authorization);

  if (!token) {
    throw new Error("Unauthorized: Invalid token or missing user ID");
  }

  // Destrukturisasi request body yang dikirim oleh Client
  const {
    account,
    code_account,
    created_by,
    description,
    jenis,
    normal_balance,
  } = req.body;

  // Validasi keberadaan parameter wajib (Required Fields validation)
  if (!code_account || !account || !jenis || !normal_balance) {
    throw new Error("All fields must be completed!");
  }

  try {
    // Instansiasi ORM Entity Model Coa dan mapping payload
    const newCoa = new Coa();
    newCoa.code_account = code_account;
    newCoa.account = account;
    newCoa.jenis = jenis as Jenis;
    newCoa.description = description || "";
    newCoa.normal_balance = normal_balance as NormalBalance;
    newCoa.created_by = created_by as any;

    // Eksekusi penyimpanan baris baru ke PostgreSQL via TypeORM
    await newCoa.save();

    // Mengembalikan response objek COA murni yang sukses dibuat
    return {
      account,
      code_account,
      jenis,
      description,
      normal_balance,
      created_by,
    };
  } catch (err) {
    // Error handling jika terjadi query error pada DB postgres
    console.error("Error creating Coa:", err);
    throw new Error("Gagal membuat Chart of Account (Coa) baru.");
  }
};
