CREATE SCHEMA IF NOT EXISTS simupro;
SET search_path TO simupro, public;

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  full_name VARCHAR(191) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'admin',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proposals (
  id BIGSERIAL PRIMARY KEY,
  client_name VARCHAR(191) NOT NULL,
  rut VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL DEFAULT '',
  contract_years INTEGER NOT NULL DEFAULT 1,
  auto_generation BOOLEAN NOT NULL DEFAULT FALSE,
  gwh_offered NUMERIC(12,3) NOT NULL DEFAULT 0,
  total_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'internal-review',
  is_draft BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1,
  previous_version_id BIGINT NULL,
  updated_by VARCHAR(191) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS proposal_audit_logs (
  id BIGSERIAL PRIMARY KEY,
  proposal_id BIGINT NOT NULL,
  event_type VARCHAR(60) NOT NULL,
  actor VARCHAR(191) NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_proposal_audit_logs_proposal_id_created_at
  ON proposal_audit_logs (proposal_id, created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_set_updated_at_on_proposals ON proposals;
CREATE TRIGGER trg_set_updated_at_on_proposals
BEFORE UPDATE ON proposals
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();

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
