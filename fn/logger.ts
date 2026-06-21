import pino, { LoggerOptions } from "pino";

// 1. Buat opsi dasar yang selalu dipakai
const loggerOptions: LoggerOptions = {
  redact: ["password", "token", "authorization", "secret"],
};

// 2. Tambahkan properti 'transport' HANYA jika bukan di mode production
if (process.env.NODE_ENV !== "production") {
  loggerOptions.transport = {
    target: "pino-pretty",
    options: { colorize: true },
  };
}

// 3. Masukkan opsi yang sudah bersih ke dalam pino()
export const logger = pino(loggerOptions);