/**
 * Tipe baris data yang dipakai bersama oleh tabel dan formulir pada panel admin.
 * Nilai numerik dari MySQL dapat berupa number atau string, sehingga tipenya dibuat longgar.
 */

export interface KegiatanItem {
  id: number
  judul: string
  kategori: string | null
  ringkasan: string | null
  deskripsi: string | null
  lokasi: string | null
  dusun: string | null
  volume: string | null
  anggaran: number | string
  sumber_dana: string | null
  pelaksana: string | null
  status: string
  progres: number | string
  tanggal_mulai: string | null
  tanggal_selesai: string | null
  tahun: number | string | null
  gambar: string | null
  foto: string[] | null
  published: number | boolean
}

export interface BeritaItem {
  id: number
  judul: string
  kategori: string
  ringkasan: string | null
  isi: string | null
  penulis: string | null
  gambar: string | null
  tanggal: string
  views: number | string
  published: number | boolean
}

export interface BumdesItem {
  id: number
  nama: string
  bidang: string | null
  deskripsi: string | null
  pengelola: string | null
  kontak: string | null
  produk: string | null
  gambar: string | null
  published: number | boolean
}

export interface PerangkatItem {
  id: number
  nama: string
  jabatan: string
  nip: string | null
  telepon: string | null
  foto: string | null
  urutan: number | string
}

export interface PenggunaItem {
  id: number
  nama: string
  username: string
  email: string | null
  role: string
  aktif: number | boolean
}

export interface InformasiItem {
  id: number
  judul: string
  kategori: string | null
  ringkasan: string | null
  isi: string | null
  ikon: string | null
  tanggal: string | null
  urutan: number | string
  published: number | boolean
}

export interface PengumumanItem {
  id: number
  judul: string
  ringkasan: string | null
  isi: string | null
  penting: number | boolean
  tanggal: string | null
  urutan: number | string
  published: number | boolean
}

export interface PengaduanItem {
  id: number
  nama: string
  kontak: string | null
  subjek: string
  pesan: string
  status: string
  created_at: string
}

export interface GaleriItem {
  id: number
  judul: string
  kategori: string | null
  deskripsi: string | null
  gambar: string
  tanggal: string | null
  published: number | boolean
}
