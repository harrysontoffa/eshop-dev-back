-- =====================================================================
-- 01-roles.sql
-- Utilisation : création des rôles et de la base, une seule fois, AVANT les migrations
-- Exécuté par : le superutilisateur PostgreSQL du conteneur Docker, avec psql
-- =====================================================================

-- eshop_migration : Prisma CLI (migrations) — propriétaire de la base et des tables
-- eshop_app       : API NestJS (DATABASE_URL)
-- eshop_lecture   : sauvegardes et statistiques, lecture seule
CREATE ROLE eshop_migration LOGIN CREATEDB;
CREATE ROLE eshop_app       LOGIN;
CREATE ROLE eshop_lecture   LOGIN;

\password eshop_migration
\password eshop_app
\password eshop_lecture

CREATE DATABASE saveurs_occitanie OWNER eshop_migration ENCODING 'UTF8';

\connect saveurs_occitanie

-- PUBLIC : tous les comptes du serveur
REVOKE ALL ON DATABASE saveurs_occitanie FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
ALTER SCHEMA public OWNER TO eshop_migration;

GRANT CONNECT ON DATABASE saveurs_occitanie TO eshop_app, eshop_lecture;
GRANT USAGE   ON SCHEMA public              TO eshop_app, eshop_lecture;

-- En production uniquement :
-- ALTER ROLE eshop_migration NOCREATEDB;
