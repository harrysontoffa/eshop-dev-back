-- =====================================================================
-- 03-privileges.sql
-- Utilisation : droits table par table, APRÈS `npx prisma migrate deploy`,
--               et de nouveau à chaque nouvelle table
-- Exécuté par : eshop_migration (propriétaire des tables), avec psql
-- =====================================================================

-- PUBLIC : tous les comptes du serveur
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;

-- eshop_app : API NestJS
GRANT SELECT, INSERT, UPDATE, DELETE
  ON "Adresse", "Message", "Producteur", "Categorie", "Label", "Produit", "Article"
  TO eshop_app;

GRANT SELECT, INSERT, UPDATE
  ON "Utilisateur", "Commande", "Paiement", "Avis"
  TO eshop_app;

GRANT SELECT, INSERT, DELETE
  ON "Favori", "NewsletterAbonne", "_LabelToProduit"
  TO eshop_app;

GRANT SELECT, INSERT
  ON "LigneCommande"
  TO eshop_app;

GRANT SELECT, UPDATE
  ON "Page"
  TO eshop_app;

-- eshop_lecture : sauvegardes et statistiques, lecture seule
GRANT SELECT
  ON "Adresse", "Message", "Producteur", "Categorie", "Label", "_LabelToProduit",
     "Produit", "Article", "Commande", "LigneCommande", "Paiement", "Avis",
     "Favori", "NewsletterAbonne", "Page", "PasserellePaiement", "TraiterPar"
  TO eshop_lecture;

GRANT SELECT ("id_utilisateur", "nom", "prenom", "role", "mail", "telephone", "date_creation")
  ON "Utilisateur"
  TO eshop_lecture;
