-- ============================================================
-- Sistem Informasi Desa - Skema Database MySQL
-- MySQL (root tanpa password). Jalankan: pnpm db:setup
-- ============================================================

CREATE DATABASE IF NOT EXISTS `sistem_desa`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `sistem_desa`;

-- ------------------------------------------------------------
-- Pengguna panel admin
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(120) NOT NULL,
  `username` VARCHAR(60) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(30) NOT NULL DEFAULT 'admin',
  `aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Sesi login (disimpan pada database)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `sessions` (
  `id` CHAR(64) NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sessions_user` (`user_id`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Pengaturan desa (key-value) - profil, kontak, statistik
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengaturan` (
  `kunci` VARCHAR(60) NOT NULL,
  `nilai` TEXT,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`kunci`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Kegiatan / proyek pembangunan desa
-- kategori: jalan_desa | jembatan_desa | perpipaan_desa | bumdes | gotong_royong | lainnya
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `kegiatan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `kategori` VARCHAR(40) NOT NULL DEFAULT 'lainnya',
  `ringkasan` VARCHAR(400) DEFAULT NULL,
  `deskripsi` TEXT,
  `lokasi` VARCHAR(200) DEFAULT NULL,
  `dusun` VARCHAR(120) DEFAULT NULL,
  `volume` VARCHAR(120) DEFAULT NULL,
  `anggaran` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `sumber_dana` VARCHAR(120) DEFAULT NULL,
  `pelaksana` VARCHAR(160) DEFAULT NULL,
  `status` ENUM('perencanaan','berjalan','selesai','tertunda') NOT NULL DEFAULT 'perencanaan',
  `progres` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `tanggal_mulai` DATE DEFAULT NULL,
  `tanggal_selesai` DATE DEFAULT NULL,
  `tahun` SMALLINT UNSIGNED DEFAULT NULL,
  `gambar` VARCHAR(255) DEFAULT NULL,
  `foto` TEXT,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_kegiatan_slug` (`slug`),
  KEY `idx_kegiatan_kategori` (`kategori`),
  KEY `idx_kegiatan_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Berita / pengumuman desa
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `berita` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `kategori` VARCHAR(60) NOT NULL DEFAULT 'umum',
  `ringkasan` VARCHAR(400) DEFAULT NULL,
  `isi` MEDIUMTEXT,
  `penulis` VARCHAR(120) DEFAULT NULL,
  `gambar` VARCHAR(255) DEFAULT NULL,
  `tanggal` DATE NOT NULL,
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_berita_slug` (`slug`),
  KEY `idx_berita_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Unit usaha BUMDes
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `bumdes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `bidang` VARCHAR(120) DEFAULT NULL,
  `deskripsi` TEXT,
  `pengelola` VARCHAR(160) DEFAULT NULL,
  `kontak` VARCHAR(120) DEFAULT NULL,
  `produk` TEXT,
  `gambar` VARCHAR(255) DEFAULT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bumdes_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Perangkat / aparatur desa
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `perangkat` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(160) NOT NULL,
  `jabatan` VARCHAR(160) NOT NULL,
  `nip` VARCHAR(60) DEFAULT NULL,
  `telepon` VARCHAR(40) DEFAULT NULL,
  `foto` VARCHAR(255) DEFAULT NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Informasi publik / dokumen (dikelola lewat panel admin)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `informasi` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `kategori` VARCHAR(80) DEFAULT NULL,
  `ringkasan` VARCHAR(400) DEFAULT NULL,
  `isi` MEDIUMTEXT,
  `ikon` VARCHAR(60) DEFAULT NULL,
  `tanggal` DATE DEFAULT NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_informasi_slug` (`slug`),
  KEY `idx_informasi_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Pengumuman resmi desa (dikelola lewat panel admin)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengumuman` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL,
  `ringkasan` VARCHAR(400) DEFAULT NULL,
  `isi` MEDIUMTEXT,
  `penting` TINYINT(1) NOT NULL DEFAULT 0,
  `tanggal` DATE DEFAULT NULL,
  `urutan` INT NOT NULL DEFAULT 0,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pengumuman_slug` (`slug`),
  KEY `idx_pengumuman_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Pengaduan / aspirasi masyarakat
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pengaduan` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(120) NOT NULL,
  `kontak` VARCHAR(120) DEFAULT NULL,
  `subjek` VARCHAR(200) NOT NULL,
  `pesan` TEXT NOT NULL,
  `status` ENUM('baru','diproses','selesai') NOT NULL DEFAULT 'baru',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pengaduan_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Galeri foto desa (dikelola lewat panel admin)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `galeri` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(200) NOT NULL,
  `kategori` VARCHAR(80) DEFAULT NULL,
  `deskripsi` TEXT,
  `gambar` VARCHAR(255) NOT NULL,
  `tanggal` DATE DEFAULT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_galeri_kategori` (`kategori`),
  KEY `idx_galeri_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
