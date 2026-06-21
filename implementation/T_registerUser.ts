import { logger } from "../fn/logger";
import { T_registerUser } from "../types/api/T_registerUser";
import { User } from "../types/model/table/User";
import bcrypt from 'bcrypt';


export const t_registerUser: T_registerUser = async (req, res) => {

  // Log untuk melacak payload mentah yang dikirim oleh client
  logger.info({ body: req.body}, "Menerima request registrasi user baru");

  // Ekstraksi dan validasi parameter masukan wajib dari request body
  const { fullname, username, password } = req.body;
  if (!fullname || !username || !password) {
    throw new Error("All form must be completed!");
  }

  // Validasi integritas keunikan data username agar tidak duplikat di database
  const user = await User.findOneBy({ username });
  if (user) {
    throw new Error("Username already exists!");
  }

  // Validasi kebijakan kekuatan kata sandi minimal (Security policy check)
  if (password.length < 6) {
    throw new Error("Password must be at least 6 chararacters long!");
  }

  // Proses enkripsi searah (One-way Hashing) password menggunakan Bcrypt dengan 10 Salt Rounds
  const hashedPassword = await bcrypt.hash(password, 10);

  // Instansiasi ORM Entity Model User dan pemetaan data baru
  const newUser = new User();
  newUser.fullname = fullname;
  newUser.username = username;
  newUser.password = hashedPassword;
  newUser.created_at = new Date(Date.now());

  // Eksekusi penyimpanan baris data pengguna baru ke PostgreSQL via TypeORM
  await newUser.save();

  // Mengembalikan status boolean sukses ke layer routing utama
  return true;
}
