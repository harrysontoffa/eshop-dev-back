# Tests de sécurité de la base de données : moindre privilège

Projet : **Les Saveurs d'Occitanie** (NestJS + Prisma 7 + PostgreSQL 17 dans Docker)
Base testée : `saveurs_occitanie` (port 5434)
Date des tests : 06/12/2026

---

## 1. Objectif

Avant ces changements, l'API se connectait avec le superutilisateur PostgreSQL du conteneur, qui a tous les droits. Si l'API était compromise (par une injection SQL, par exemple), un attaquant pouvait tout lire, tout modifier et tout supprimer, structure de la base comprise.

On applique désormais le **principe du moindre privilège** : chaque usage a son propre rôle, avec seulement les droits dont il a besoin.

| Rôle | Utilisé par | Droits |
|---|---|---|
| `eshop_migration` | CLI Prisma (`prisma migrate`, `prisma studio`) | Propriétaire de la base et des tables : seul rôle autorisé à créer, modifier et supprimer des tables (CREATE, ALTER, DROP) |
| `eshop_app` | API NestJS (`DATABASE_URL`) | Droits sur les **lignes** uniquement, table par table ; jamais CREATE, ALTER ou DROP |
| `eshop_lecture` | Sauvegardes, statistiques | Lecture seule, **sans accès à la colonne `mot_de_passe`** |

Scripts SQL :
- `sql/01-roles.sql` : création des rôles et de la base, fermeture des droits de `PUBLIC` (exécuté par le superutilisateur, avant les migrations) ;
- `sql/03-privileges.sql` : droits table par table (exécuté par `eshop_migration`, après les migrations).

---

## 2. Droits accordés à `eshop_app`

| Tables | SELECT | INSERT | UPDATE | DELETE |
|---|:-:|:-:|:-:|:-:|
| `Adresse`, `Message`, `Producteur`, `Categorie`, `Label`, `Produit`, `Article` | ✅ | ✅ | ✅ | ✅ |
| `Utilisateur`, `Commande`, `Paiement`, `Avis` | ✅ | ✅ | ✅ | ❌ |
| `Favori`, `NewsletterAbonne`, `_LabelToProduit` | ✅ | ✅ | ❌ | ✅ |
| `LigneCommande` | ✅ | ✅ | ❌ | ❌ |
| `Page` | ✅ | ❌ | ✅ | ❌ |
| `PasserellePaiement`, `TraiterPar`, `_prisma_migrations` | ❌ | ❌ | ❌ | ❌ |

Choix métier :
- **Pas de DELETE sur `Commande`, `Paiement` ni `Utilisateur`** : ce sont des traces comptables et légales, qu'on ne supprime pas depuis l'application.
- **Pas d'UPDATE sur `LigneCommande`** : une commande validée ne doit plus changer de contenu.

---

## 3. Vérifications préalables

| # | Étape | Vérification | Attendu | Obtenu | Résultat |
|---|---|---|---|---|---|
| V1 | Rôles (`01-roles.sql`) | `\du` : les 3 rôles existent | `eshop_migration`, `eshop_app`, `eshop_lecture` | présents tous les trois | ✅ OK |
| V2 | Rôles | `\du` : seul `eshop_migration` a `Create DB` (en dehors du superutilisateur) | oui | `eshop_app` et `eshop_lecture` : aucun attribut | ✅ OK |
| V3 | Base | `\l` : propriétaire de `saveurs_occitanie` | `eshop_migration` | `eshop_migration` | ✅ OK |
| V4 | Base | `\l` : droits sur la base | `CONNECT` seulement pour `eshop_app` et `eshop_lecture`, rien pour `PUBLIC` | `eshop_app=c`, `eshop_lecture=c`, aucune ligne pour `PUBLIC` | ✅ OK |
| V5 | Migrations | `npx prisma migrate deploy` (connexion `eshop_migration`) | 11 migrations appliquées | 11 appliquées, sans erreur | ✅ OK |
| V6 | Migrations | `\dt` : nombre de tables et propriétaire | 18 tables + `_prisma_migrations`, toutes à `eshop_migration` | 19 sur 19 à `eshop_migration` | ✅ OK |
| V7 | Privilèges (`03-privileges.sql`) | exécution par `eshop_migration` | 1 `REVOKE` + 7 `GRANT`, sans erreur | 1 `REVOKE` + 7 `GRANT`, sans erreur | ✅ OK |

---

## 4. Tests de sécurité

Chaque test tourne dans une transaction annulée à la fin (`BEGIN` … `ROLLBACK`). Même si une commande dangereuse réussissait à tort, rien ne serait supprimé ni modifié.

### 4.1 Rôle `eshop_app` (API)

Connexion **depuis Windows, par le port 5434, avec le mot de passe** lu dans `.env`. Le pilote est `pg`, celui qu'utilise l'API via `@prisma/adapter-pg`. Les conditions sont donc identiques à celles de l'API, authentification comprise.

| # | Test | Ce qu'on vérifie | Attendu | Obtenu | Résultat |
|---|---|---|---|---|---|
| T1 | `DROP TABLE "Message";` | L'API ne peut pas détruire la structure | échec : `must be owner` | `42501 must be owner of table Message` | ✅ OK |
| T2 | `DELETE FROM "Commande";` | Les commandes (trace comptable) ne peuvent pas être effacées | échec : `permission denied` | `42501 permission denied for table Commande` | ✅ OK |
| T3 | `UPDATE "LigneCommande" SET "quantite" = 0;` | Le contenu d'une commande ne peut pas être modifié | échec : `permission denied` | `42501 permission denied for table LigneCommande` | ✅ OK |
| T4 | `SELECT COUNT(*) FROM "Produit";` | L'API peut toujours lire le catalogue | succès | succès (`0`, base neuve) | ✅ OK |
| T5 | Tables sans droit `SELECT` pour `eshop_app` (requête ci-dessous) | Seules les tables non utilisées par l'API sont fermées | `_prisma_migrations`, `PasserellePaiement`, `TraiterPar` | `_prisma_migrations`, `PasserellePaiement`, `TraiterPar` | ✅ OK |

Requête du test T5 :

```sql
SELECT tablename FROM pg_tables
WHERE schemaname = 'public'
  AND NOT has_table_privilege('eshop_app', format('%I.%I', schemaname, tablename), 'SELECT');
```

### 4.2 Rôle `eshop_lecture` (lecture seule)

Connexion **depuis l'intérieur du conteneur** (`docker exec ... psql -U eshop_lecture`). Les **droits** sont vérifiés, mais pas le **mot de passe** : l'image officielle `postgres` accepte les connexions locales sans mot de passe (`trust`).

| # | Test | Ce qu'on vérifie | Attendu | Obtenu | Résultat |
|---|---|---|---|---|---|
| T6 | `SELECT "mot_de_passe" FROM "Utilisateur";` | Les mots de passe (hachés) restent inaccessibles | échec | `permission denied for table Utilisateur` | ✅ OK |
| T7 | `SELECT "nom" FROM "Utilisateur";` | Les autres colonnes restent lisibles (droit par colonne) | succès | succès (`0` ligne, base neuve) | ✅ OK |
| T8 | `INSERT INTO "Categorie" ...` | Le rôle ne peut rien écrire | échec | `permission denied for table Categorie` | ✅ OK |

---

## 5. Bilan

**7 vérifications préalables et 8 tests de sécurité : tous conformes.**

| Menace | Protection vérifiée |
|---|---|
| Destruction de tables depuis l'API | T1 : seul le propriétaire `eshop_migration` peut faire un `DROP` |
| Effacement de données comptables | T2 : pas de `DELETE` sur `Commande` |
| Falsification d'une commande validée | T3 : pas d'`UPDATE` sur `LigneCommande` |
| Fuite des mots de passe par un compte de lecture | T6 : colonne `mot_de_passe` exclue du droit `SELECT` |
| Écriture par un compte de lecture | T8 : aucun droit `INSERT` |
| Accès d'un autre compte du serveur | V4 : droits de `PUBLIC` retirés sur la base, le schéma et les tables |

---

## 6. Limites et suites

- **Route `DELETE /utilisateur/:id`** : `eshop_app` n'a pas le droit `DELETE` sur `Utilisateur`, c'est un choix assumé. Cette route renvoie donc une erreur 500 (`permission denied for table Utilisateur`). Elle est à adapter sur une autre branche : suppression de la route, ou anonymisation du compte comme dans l'UC32.
- **Mot de passe de `eshop_lecture`** : il n'a pas été vérifié par une connexion réseau (voir 4.2).
- **Connexions locales au conteneur** : elles se font sans mot de passe (`trust`, réglage par défaut de l'image `postgres`). C'est acceptable en développement ; en production, il faut exiger un mot de passe partout (`scram-sha-256`).
- **En production** : retirer `CREATEDB` à `eshop_migration` (`ALTER ROLE eshop_migration NOCREATEDB;`).
- **Nouvelle table** : relancer `sql/03-privileges.sql` après chaque migration qui ajoute une table, en y ajoutant ses droits.

---

## 7. Rejouer les tests

```bash
# Tests eshop_app : n'importe quel client PostgreSQL connecté avec DATABASE_URL (rôle eshop_app)
# Tests eshop_lecture : depuis le conteneur
MSYS_NO_PATHCONV=1 docker exec -it eshop_database psql -U eshop_lecture -d saveurs_occitanie
```

Puis, pour chaque commande dangereuse :

```sql
BEGIN;
DROP TABLE "Message";   -- la commande à tester
ROLLBACK;
```

Les mots de passe ne figurent dans aucun fichier commité : ils sont uniquement dans `.env`, ignoré par Git.
