CREATE DATABASE IF NOT EXISTS simupro_php CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE simupro_php;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  full_name VARCHAR(191) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'admin',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proposals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(191) NOT NULL,
  rut VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL DEFAULT '',
  contract_years INT UNSIGNED NOT NULL DEFAULT 1,
  auto_generation TINYINT(1) NOT NULL DEFAULT 0,
  gwh_offered DECIMAL(12,3) NOT NULL DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'internal-review',
  is_draft TINYINT(1) NOT NULL DEFAULT 0,
  version INT UNSIGNED NOT NULL DEFAULT 1,
  previous_version_id INT UNSIGNED NULL,
  updated_by VARCHAR(191) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proposal_audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  proposal_id INT UNSIGNED NOT NULL,
  event_type VARCHAR(60) NOT NULL,
  actor VARCHAR(191) NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_proposal_id_created_at (proposal_id, created_at)
);

INSERT INTO users (email, full_name, role, password_hash)
SELECT 'demo@enel.com', 'Usuario Demo', 'admin', '$2y$12$2MQR33aU9B4LcD1V3WMXOu79n2m3sU211GsN/soEuQ9TpbvTh6TeG'
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE email = 'demo@enel.com'
);

INSERT INTO proposals (client_name, rut, total_amount, status)
SELECT 'Empresa Demo S.A.', '76.123.456-7', 15000000, 'sent-to-client'
WHERE NOT EXISTS (
  SELECT 1 FROM proposals WHERE rut = '76.123.456-7'
);

INSERT INTO proposals (client_name, rut, total_amount, status)
SELECT 'Comercial XYZ Ltda.', '77.987.654-3', 8500000, 'internal-review'
WHERE NOT EXISTS (
  SELECT 1 FROM proposals WHERE rut = '77.987.654-3'
);
