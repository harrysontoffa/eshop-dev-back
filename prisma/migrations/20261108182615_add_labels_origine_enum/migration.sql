/*
  Warnings:

  - Changed the type of `origine` on the `Produit` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "Origine" AS ENUM ('GERS', 'AVEYRON', 'HAUTE_GARONNE', 'TARN', 'ARIEGE', 'PYRENEES');

-- AlterTable
ALTER TABLE "Produit" DROP COLUMN "origine",
ADD COLUMN     "origine" "Origine" NOT NULL;

-- CreateTable
CREATE TABLE "Label" (
    "id_label" UUID NOT NULL,
    "nom" TEXT NOT NULL,
    "icone" TEXT,

    CONSTRAINT "Label_pkey" PRIMARY KEY ("id_label")
);

-- CreateTable
CREATE TABLE "_LabelToProduit" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_LabelToProduit_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Label_nom_key" ON "Label"("nom");

-- CreateIndex
CREATE INDEX "_LabelToProduit_B_index" ON "_LabelToProduit"("B");

-- AddForeignKey
ALTER TABLE "_LabelToProduit" ADD CONSTRAINT "_LabelToProduit_A_fkey" FOREIGN KEY ("A") REFERENCES "Label"("id_label") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LabelToProduit" ADD CONSTRAINT "_LabelToProduit_B_fkey" FOREIGN KEY ("B") REFERENCES "Produit"("id_produit") ON DELETE CASCADE ON UPDATE CASCADE;
