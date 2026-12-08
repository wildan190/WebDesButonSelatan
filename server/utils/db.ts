import mysql from 'mysql2/promise'

let pool: mysql.Pool | null = null

/**
 * Pool koneksi MySQL (singleton per proses Nitro).
 * Konfigurasi diambil dari runtimeConfig (default: root tanpa password).
 */
export function usePool(): mysql.Pool {
  if (!pool) {
    const config = useRuntimeConfig()
    pool = mysql.createPool({
      host: config.db.host,
      port: Number(config.db.port),
      user: config.db.user,
      password: config.db.password,
      database: config.db.name,
      waitForConnections: true,
      // Batasi pool koneksi (traffic situs desa cenderung rendah); tiap koneksi
      // menambah beban RAM di server MySQL, jadi kecilkan agar lebih hemat.
      connectionLimit: 5,
      queueLimit: 0,
      charset: 'utf8mb4_general_ci',
      // MySQL 8+/9 memakai caching_sha2_password; izinkan ambil RSA public key saat koneksi non-TLS.
      allowPublicKeyRetrieval: true,
      // Mengembalikan DATE/DATETIME sebagai string agar nilai tanggal tidak bergeser oleh zona waktu.
      dateStrings: true
    })
  }

  return pool
}

/** Menjalankan query dan mengembalikan daftar baris. */
export async function dbQuery<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await usePool().query(sql, params)
  return rows as T[]
}

/** Menjalankan query dan mengembalikan satu baris pertama (atau null). */
export async function dbQueryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await dbQuery<T>(sql, params)
  return rows[0] ?? null
}

/** Menjalankan statement (INSERT/UPDATE/DELETE) dan mengembalikan hasilnya. */
export async function dbExecute<T = mysql.ResultSetHeader>(sql: string, params: unknown[] = []): Promise<T> {
  const [result] = await usePool().query(sql, params)
  return result as T
}
