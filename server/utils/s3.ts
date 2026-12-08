import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

/** Bentuk konfigurasi object storage yang dibaca dari runtimeConfig.s3. */
interface KonfigurasiS3 {
  accessKeyId: string
  secretAccessKey: string
  region: string
  bucket: string
  endpoint: string
  forcePathStyle: boolean
}

let klien: S3Client | null = null

function konfigurasiS3(): KonfigurasiS3 {
  const cfg = useRuntimeConfig().s3 as Partial<KonfigurasiS3>

  // Nilai runtimeConfig dipakai lebih dulu; jika kosong (mis. saat build di CI tanpa env),
  // jatuh ke environment variable AWS_* yang diisi kontainer saat deploy.
  return {
    accessKeyId: cfg.accessKeyId || process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: cfg.secretAccessKey || process.env.AWS_SECRET_ACCESS_KEY || '',
    region: cfg.region || process.env.AWS_DEFAULT_REGION || 'us-east-1',
    bucket: cfg.bucket || process.env.AWS_BUCKET || '',
    endpoint: cfg.endpoint || process.env.AWS_ENDPOINT || '',
    forcePathStyle: cfg.forcePathStyle || process.env.AWS_USE_PATH_STYLE_ENDPOINT === 'true'
  }
}

/** Klien S3 tunggal (di-cache) untuk object storage S3-compatible. */
function klienS3(): S3Client {
  if (klien) return klien

  const cfg = konfigurasiS3()
  klien = new S3Client({
    region: cfg.region,
    endpoint: cfg.endpoint,
    forcePathStyle: cfg.forcePathStyle,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey
    },
    // Menonaktifkan checksum otomatis agar kompatibel dengan penyedia S3-compatible.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED'
  })

  return klien
}

/** URL publik objek berdasarkan skema path-style (endpoint/bucket/key). */
export function urlPublikS3(key: string): string {
  const cfg = konfigurasiS3()
  return `${cfg.endpoint.replace(/\/+$/, '')}/${cfg.bucket}/${key}`
}

/**
 * Mengunggah berkas ke object storage dan mengembalikan URL publiknya.
 * @param data Isi berkas.
 * @param key Path objek di dalam bucket (mis. uploads/123-abcd.jpg).
 * @param contentType MIME type berkas.
 */
export async function unggahKeObjectStorage(data: Buffer, key: string, contentType: string): Promise<string> {
  const cfg = konfigurasiS3()

  await klienS3().send(new PutObjectCommand({
    Bucket: cfg.bucket,
    Key: key,
    Body: data,
    ContentType: contentType,
    ACL: 'public-read'
  }))

  return urlPublikS3(key)
}
