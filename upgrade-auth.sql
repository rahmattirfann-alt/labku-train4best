-- LabKu: tambah tabel users + akun awal ke database yang sudah ada.
-- Impor file ini saja di phpMyAdmin (database labku), tidak menghapus data lain.

USE labku;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(120) NOT NULL,
  nim VARCHAR(20) NULL,
  role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Akun awal (ganti password setelah demo):
--   admin  / admin123  (role admin)
--   rahmat / user123   (role user)
INSERT INTO users (username, password_hash, name, nim, role) VALUES
  ('admin', '$2b$12$si0Z6MBuOuLgjl61luhsses6s9G6M5XnzjqIx3LXtFIKIiBjLqntS', 'Admin Lab', NULL, 'admin'),
  ('rahmat', '$2b$12$Was2kiiTwy2Idy2QxXP4xeufiKR74Nz0HCvNv5fWPUsyXlltr.JNe', 'Rahmat Irfan', '422510175', 'user')
ON DUPLICATE KEY UPDATE
  password_hash = VALUES(password_hash),
  name = VALUES(name),
  nim = VALUES(nim),
  role = VALUES(role);

