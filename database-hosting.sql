-- LabKu — skema database MySQL untuk hosting bersama/CyberPanel
-- Pilih database hosting yang sudah dibuat di phpMyAdmin, lalu impor file ini.
-- File ini sengaja tidak membuat/memilih database sendiri karena nama database
-- hosting biasanya diberi prefix oleh panel, misalnya labk_labku.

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

CREATE TABLE IF NOT EXISTS tools (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  total_stock INT UNSIGNED NOT NULL DEFAULT 0,
  condition_status VARCHAR(40) NOT NULL DEFAULT 'Baik',
  icon VARCHAR(40) NOT NULL DEFAULT 'laptop',
  description VARCHAR(255) NOT NULL DEFAULT '',
  specs VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS loans (
  id CHAR(36) PRIMARY KEY,
  borrower_name VARCHAR(120) NOT NULL,
  borrower_id VARCHAR(20) NOT NULL,
  tool_id VARCHAR(50) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  borrow_date DATE NOT NULL,
  return_date DATE NOT NULL,
  returned_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_loans_tool
    FOREIGN KEY (tool_id) REFERENCES tools(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  INDEX idx_loans_tool_active (tool_id, returned_at),
  INDEX idx_loans_return_date (return_date)
) ENGINE=InnoDB;

INSERT INTO tools (id, name, category, total_stock, condition_status, icon, description, specs) VALUES
  ('laptop', 'Laptop ASUS Vivobook', 'Komputer', 10, 'Baik', 'laptop', 'Untuk praktikum pemrograman dan presentasi.', 'Intel Core i5, RAM 16 GB, SSD 512 GB'),
  ('proyektor', 'Proyektor Epson', 'Multimedia', 4, 'Baik', 'projector', 'Untuk presentasi kelas dan seminar.', '3LCD, 3600 lumens, HDMI dan VGA'),
  ('router', 'Router MikroTik', 'Jaringan', 8, 'Baik', 'router', 'Untuk praktikum konfigurasi jaringan.', 'RouterOS, 5 port Gigabit, Wi-Fi dual band'),
  ('switch', 'Switch 24 Port', 'Jaringan', 6, 'Baik', 'switch', 'Untuk membangun topologi LAN.', '24 port Gigabit, unmanaged'),
  ('lan-tester', 'LAN Tester', 'Jaringan', 12, 'Baik', 'tester', 'Untuk mengecek kabel UTP dan konektor RJ45.', 'Tes kabel UTP, STP, dan konektor RJ45'),
  ('multimeter', 'Multimeter Digital', 'Elektronik', 9, 'Baik', 'multimeter', 'Untuk mengukur tegangan, arus, dan resistansi.', 'True RMS, tegangan, arus, dan resistansi'),
  ('arduino', 'Arduino Uno', 'Elektronik', 15, 'Baik', 'arduino', 'Untuk praktikum mikrokontroler dan IoT.', 'ATmega328P, 14 pin digital, 6 pin analog'),
  ('kamera', 'Kamera DSLR Canon', 'Multimedia', 3, 'Baik', 'camera', 'Untuk dokumentasi acara kampus.', 'Sensor APS-C, lensa kit 18-55mm')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  total_stock = VALUES(total_stock),
  condition_status = VALUES(condition_status),
  icon = VALUES(icon),
  description = VALUES(description),
  specs = VALUES(specs);

INSERT INTO loans (id, borrower_name, borrower_id, tool_id, purpose, borrow_date, return_date, returned_at) VALUES
  (UUID(), 'Rahmat Irfan', '422510175', 'router', 'Praktikum konfigurasi router', CURDATE() - INTERVAL 1 DAY, CURDATE() + INTERVAL 2 DAY, NULL),
  (UUID(), 'Sinta Maharani', '422510188', 'kamera', 'Dokumentasi kegiatan kampus', CURDATE() - INTERVAL 5 DAY, CURDATE() - INTERVAL 1 DAY, NULL),
  (UUID(), 'Budi Santoso', '422510201', 'arduino', 'Projek mikrokontroler', CURDATE() - INTERVAL 7 DAY, CURDATE() - INTERVAL 5 DAY, NOW() - INTERVAL 5 DAY);
