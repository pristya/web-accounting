import { T_loginUser } from "../types/api/T_loginUser";
import { Token } from "../types/model/table/Token";
import { User } from "../types/model/table/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const t_loginUser: T_loginUser = async (req, res) => {

  // Ekstraksi dan validasi parameter masukan wajib dari request body
  const { username, password } = req.body;
  if (!username || !password) {
    throw new Error("Username and password must be completed!");
  }

  // Pencarian entitas pengguna berdasarkan username unik
  const user = await User.findOneBy({ username });
  if (!user) {
    throw new Error("Username not found!");
  }

  // Komparasi keamanan password input (plain text) dengan hash database via Bcrypt
  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new Error("Invalid username or password!");
  }

  // Inisialisasi Kunci Rahasia JWT (Fallback jika env belum terpasang)
  const JWT_SECRET =
    process.env.JWT_SECRET ||
    "kunci_rahasia_yang_sangat_aman_dan_panjang_sekali_123!@#";

  // Penandatanganan (Signing) Payload untuk men-generate JWT Token baru
  const jwtToken = jwt.sign(
    {
      id: user.id,
      username: user.username,
    },
    JWT_SECRET,
  );

  // Pencatatan dan penyimpanan log sesi token ke database master Token
  const newToken = new Token();
  newToken.id_user = user.id;
  newToken.token = jwtToken;
  // Menetapkan waktu kedaluwarsa sesi token (Masa aktif: 24 Jam kedepan)
  newToken.expired_at = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await newToken.save();

  // Mengembalikan response objek akhir berupa token akses dan data profil pengguna
  return {
    token: jwtToken,
    data: user,
  };
};
