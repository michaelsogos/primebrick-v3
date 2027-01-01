-- Logical databases for the Ory suite on the supplied PostgreSQL server.
-- Idempotent: runs on every infra boot, creates only what is missing.
SELECT 'CREATE DATABASE kratos' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'kratos')\gexec
SELECT 'CREATE DATABASE hydra' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'hydra')\gexec
