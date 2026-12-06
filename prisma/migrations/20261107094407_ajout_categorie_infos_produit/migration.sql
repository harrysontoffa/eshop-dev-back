/*
  Warnings:

  - Added the required column `allergenes` to the `Produit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contenance` to the `Produit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `id_categorie` to the `Produit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ingredients` to the `Produit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unite` to the `Produit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Produit` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UniteMesure" AS ENUM ('CL', 'L', 'G', 'KG', 'PIECE');

-- AlterTable
ALTER TABLE "Producteur" ADD COLUMN     "actif" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Produit" ADD COLUMN     "allergenes" TEXT NOT NULL,
ADD COLUMN     "conservation" TEXT,
ADD COLUMN     "contenance" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "id_categorie" UUID NOT NULL,
ADD COLUMN     "ingredients" TEXT NOT NULL,
ADD COLUMN     "unite" "UniteMesure" NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "Categorie" (
    "id_categorie" UUID NOT NULL,
    "nom" TEXT NOT NULL,

    CONSTRAINT "Categorie_pkey" PRIMARY KEY ("id_categorie")
);

-- CreateIndex
CREATE UNIQUE INDEX "Categorie_nom_key" ON "Categorie"("nom");

-- AddForeignKey
ALTER TABLE "Produit" ADD CONSTRAINT "Produit_id_categorie_fkey" FOREIGN KEY ("id_categorie") REFERENCES "Categorie"("id_categorie") ON DELETE RESTRICT ON UPDATE CASCADE;
