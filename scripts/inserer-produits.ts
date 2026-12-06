// Script ponctuel (PAS un seed Prisma) : insère 30 produits de terroir occitan.
// Lancement manuel : npx ts-node scripts/inserer-produits.ts
import 'dotenv/config';
import { copyFile, readdir } from 'fs/promises';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { Origine, PrismaClient, UniteMesure } from '@prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  'Fromages',
  'Charcuterie',
  'Épicerie salée',
  'Miels et confitures',
  'Boissons',
  'Fruits et légumes',
];

const LABELS: { nom: string; icone: string }[] = [
  { nom: 'Bio', icone: 'bio' },
  { nom: '100% Naturel', icone: 'feuille' },
  { nom: 'Sans conservateurs', icone: 'goutte' },
  { nom: 'Recette artisanale', icone: 'marmite' },
  { nom: 'Récolté en montagne', icone: 'montagne' },
  { nom: 'Producteur local', icone: 'fleur' },
];

const AUCUN = 'Aucun allergène majeur';

interface ProduitSeed {
  nom: string;
  description: string;
  prix: number;
  stock: number;
  contenance: number;
  unite: UniteMesure;
  ingredients: string;
  allergenes: string;
  conservation?: string;
  origine: Origine;
  categorie: string;
  labels: string[];
}

const PRODUITS: ProduitSeed[] = [
  // ───────── GERS ─────────
  {
    nom: 'Foie gras de canard entier du Gers',
    description:
      "Foie gras de canard entier mi-cuit, préparé à l'ancienne dans une ferme gersoise. Idéal pour les repas de fête.",
    prix: 38,
    stock: 15,
    contenance: 180,
    unite: 'G',
    ingredients: "Foie gras de canard, sel, poivre, armagnac",
    allergenes: AUCUN,
    conservation:
      'À conserver au réfrigérateur entre 0 et 4 °C. Consommer dans les 3 jours après ouverture.',
    origine: 'GERS',
    categorie: 'Charcuterie',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: 'Confit de canard du Gers',
    description:
      'Quatre cuisses de canard confites lentement dans leur graisse, prêtes à dorer à la poêle ou au four.',
    prix: 24.5,
    stock: 22,
    contenance: 800,
    unite: 'G',
    ingredients: 'Cuisses de canard, graisse de canard, sel, poivre',
    allergenes: AUCUN,
    origine: 'GERS',
    categorie: 'Charcuterie',
    labels: ['Producteur local', 'Sans conservateurs'],
  },
  {
    nom: 'Floc de Gascogne blanc',
    description:
      "Apéritif gascon issu de l'assemblage de jus de raisin frais et d'armagnac jeune. À servir bien frais.",
    prix: 14.9,
    stock: 30,
    contenance: 75,
    unite: 'CL',
    ingredients: "Jus de raisin, armagnac",
    allergenes: 'Sulfites',
    conservation:
      'À conserver à l’abri de la lumière. Après ouverture, garder au frais et consommer sous 2 mois.',
    origine: 'GERS',
    categorie: 'Boissons',
    labels: ['Producteur local'],
  },
  {
    nom: 'Armagnac VSOP 70 cl',
    description:
      "Armagnac vieilli au moins quatre ans en fût de chêne, aux arômes de fruits secs et de vanille.",
    prix: 42,
    stock: 8,
    contenance: 70,
    unite: 'CL',
    ingredients: "Eau-de-vie de vin d'Armagnac",
    allergenes: AUCUN,
    origine: 'GERS',
    categorie: 'Boissons',
    labels: ['Recette artisanale'],
  },
  {
    nom: 'Huile de tournesol pressée à froid',
    description:
      'Huile vierge de tournesol pressée à froid sur la ferme, au goût doux et légèrement noisette.',
    prix: 8.5,
    stock: 45,
    contenance: 1,
    unite: 'L',
    ingredients: 'Graines de tournesol',
    allergenes: AUCUN,
    conservation:
      'À conserver à l’abri de la lumière et de la chaleur. À consommer dans les 6 mois après ouverture.',
    origine: 'GERS',
    categorie: 'Épicerie salée',
    labels: ['Bio', '100% Naturel'],
  },

  // ───────── AVEYRON ─────────
  {
    nom: 'Roquefort de brebis',
    description:
      'Roquefort affiné en cave naturelle, à la pâte crémeuse persillée et au caractère affirmé.',
    prix: 9.8,
    stock: 40,
    contenance: 150,
    unite: 'G',
    ingredients:
      'Lait cru de brebis, présure, sel, Penicillium roqueforti',
    allergenes: 'Lait',
    conservation:
      'À conserver au réfrigérateur entre 4 et 8 °C, dans son papier d’origine.',
    origine: 'AVEYRON',
    categorie: 'Fromages',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: 'Bleu des Causses',
    description:
      'Fromage à pâte persillée affiné dans les caves des Causses, plus doux et crémeux que le roquefort.',
    prix: 8.9,
    stock: 0,
    contenance: 200,
    unite: 'G',
    ingredients: 'Lait de vache, présure, sel, Penicillium roqueforti',
    allergenes: 'Lait',
    origine: 'AVEYRON',
    categorie: 'Fromages',
    labels: ['Producteur local'],
  },
  {
    nom: "Tome fraîche de l'Aubrac pour aligot",
    description:
      "Tome fraîche de l'Aubrac, parfaite pour réaliser un aligot filant avec des pommes de terre.",
    prix: 12.9,
    stock: 26,
    contenance: 1,
    unite: 'KG',
    ingredients: 'Lait de vache, présure, sel',
    allergenes: 'Lait',
    conservation:
      'À conserver au réfrigérateur entre 2 et 6 °C et à consommer dans les 7 jours.',
    origine: 'AVEYRON',
    categorie: 'Fromages',
    labels: ['Producteur local', 'Récolté en montagne'],
  },
  {
    nom: "Saucisse sèche de l'Aveyron",
    description:
      'Saucisse sèche pur porc, séchée lentement et assaisonnée à l’ail et au poivre.',
    prix: 9.5,
    stock: 33,
    contenance: 250,
    unite: 'G',
    ingredients: 'Viande de porc, sel, poivre, ail, ferments',
    allergenes: AUCUN,
    conservation:
      'À conserver dans un endroit frais et sec. Après entame, au réfrigérateur.',
    origine: 'AVEYRON',
    categorie: 'Charcuterie',
    labels: ['Recette artisanale', 'Sans conservateurs'],
  },
  {
    nom: "Confiture de myrtilles de l'Aubrac",
    description:
      'Confiture de myrtilles sauvages cueillies à la main sur le plateau de l’Aubrac, cuite en chaudron.',
    prix: 5.9,
    stock: 50,
    contenance: 250,
    unite: 'G',
    ingredients: 'Myrtilles, sucre de canne, jus de citron, pectine',
    allergenes: AUCUN,
    conservation:
      'À conserver au réfrigérateur après ouverture et à consommer sous 3 semaines.',
    origine: 'AVEYRON',
    categorie: 'Miels et confitures',
    labels: ['Récolté en montagne', '100% Naturel'],
  },

  // ───────── HAUTE-GARONNE ─────────
  {
    nom: 'Cassoulet de Toulouse artisanal',
    description:
      'Cassoulet mijoté aux haricots blancs, saucisse de Toulouse et confit de canard, en bocal prêt à réchauffer.',
    prix: 13.9,
    stock: 28,
    contenance: 840,
    unite: 'G',
    ingredients:
      'Haricots blancs, saucisse de Toulouse, confit de canard, couenne, tomate, ail, oignon, sel, poivre',
    allergenes: AUCUN,
    conservation:
      'À conserver à température ambiante avant ouverture. Après ouverture, au réfrigérateur 3 jours.',
    origine: 'HAUTE_GARONNE',
    categorie: 'Épicerie salée',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: 'Saucisse de Toulouse',
    description:
      'Saucisse fraîche de porc hachée gros, simplement assaisonnée de sel et de poivre. À griller ou à braiser.',
    prix: 8.9,
    stock: 35,
    contenance: 500,
    unite: 'G',
    ingredients: 'Viande de porc, sel, poivre',
    allergenes: AUCUN,
    conservation:
      'À conserver au réfrigérateur entre 0 et 4 °C et à consommer sous 3 jours.',
    origine: 'HAUTE_GARONNE',
    categorie: 'Charcuterie',
    labels: ['Producteur local'],
  },
  {
    nom: 'Sirop de violette de Toulouse',
    description:
      'Sirop parfumé à la violette de Toulouse, à diluer dans de l’eau, du lait ou du champagne.',
    prix: 7.5,
    stock: 42,
    contenance: 50,
    unite: 'CL',
    ingredients: 'Sucre, eau, extrait de fleurs de violette',
    allergenes: AUCUN,
    origine: 'HAUTE_GARONNE',
    categorie: 'Boissons',
    labels: ['100% Naturel'],
  },
  {
    nom: 'Tomme de brebis du Comminges',
    description:
      'Tomme de brebis à pâte pressée non cuite, affinée trois mois, aux notes de noisette.',
    prix: 16.9,
    stock: 12,
    contenance: 500,
    unite: 'G',
    ingredients: 'Lait de brebis, présure, sel, ferments lactiques',
    allergenes: 'Lait',
    conservation:
      'À conserver au réfrigérateur dans le bac à fromage. Sortir 30 minutes avant dégustation.',
    origine: 'HAUTE_GARONNE',
    categorie: 'Fromages',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: 'Tomates anciennes du Lauragais',
    description:
      'Assortiment de tomates anciennes de variétés différentes, cueillies à maturité et riches en saveur.',
    prix: 5.5,
    stock: 60,
    contenance: 1,
    unite: 'KG',
    ingredients: 'Tomates anciennes',
    allergenes: AUCUN,
    origine: 'HAUTE_GARONNE',
    categorie: 'Fruits et légumes',
    labels: ['Bio', 'Producteur local'],
  },

  // ───────── TARN ─────────
  {
    nom: 'Ail rose de Lautrec',
    description:
      "Ail rose récolté dans le Tarn, tressé à la main. Goût fin et parfumé, il se conserve longtemps.",
    prix: 4.5,
    stock: 70,
    contenance: 250,
    unite: 'G',
    ingredients: 'Ail rose',
    allergenes: AUCUN,
    conservation: 'À conserver dans un endroit sec, aéré et à l’abri de la lumière.',
    origine: 'TARN',
    categorie: 'Fruits et légumes',
    labels: ['Producteur local', '100% Naturel'],
  },
  {
    nom: 'Gaillac rouge Braucol',
    description:
      "Vin rouge de Gaillac issu du cépage braucol, aux arômes de fruits rouges et d'épices douces.",
    prix: 11.5,
    stock: 40,
    contenance: 75,
    unite: 'CL',
    ingredients: 'Raisin (braucol, duras, syrah)',
    allergenes: 'Sulfites',
    conservation:
      'À conserver couché, à l’abri de la lumière, dans un endroit frais.',
    origine: 'TARN',
    categorie: 'Boissons',
    labels: ['Bio'],
  },
  {
    nom: 'Gaillac blanc doux',
    description:
      "Vin blanc moelleux de Gaillac aux notes de miel et de fruits confits, parfait avec le foie gras.",
    prix: 12.9,
    stock: 0,
    contenance: 75,
    unite: 'CL',
    ingredients: 'Raisin (mauzac, len de l’el)',
    allergenes: 'Sulfites',
    conservation:
      'À conserver couché, à l’abri de la lumière. Servir frais entre 8 et 10 °C.',
    origine: 'TARN',
    categorie: 'Boissons',
    labels: ['Producteur local'],
  },
  {
    nom: 'Pâté de campagne du Tarn',
    description:
      'Pâté de campagne traditionnel, rustique et bien assaisonné, à déguster sur du pain grillé.',
    prix: 6.4,
    stock: 38,
    contenance: 200,
    unite: 'G',
    ingredients: 'Viande de porc, foie de porc, oignon, ail, sel, poivre',
    allergenes: AUCUN,
    conservation:
      'À conserver au réfrigérateur après ouverture et à consommer sous 4 jours.',
    origine: 'TARN',
    categorie: 'Charcuterie',
    labels: ['Recette artisanale', 'Sans conservateurs'],
  },
  {
    nom: 'Miel de fleurs du Tarn',
    description:
      'Miel de fleurs sauvages récolté par un apiculteur tarnais, à la texture onctueuse et au goût floral.',
    prix: 9.9,
    stock: 47,
    contenance: 500,
    unite: 'G',
    ingredients: 'Miel de fleurs',
    allergenes: AUCUN,
    origine: 'TARN',
    categorie: 'Miels et confitures',
    labels: ['Bio', '100% Naturel'],
  },

  // ───────── ARIÈGE ─────────
  {
    nom: "Fromage de chèvre de l'Ariège",
    description:
      'Fromage de chèvre fermier au lait cru, affiné quelques semaines en montagne, à la pâte souple.',
    prix: 7.2,
    stock: 18,
    contenance: 180,
    unite: 'G',
    ingredients: 'Lait cru de chèvre, présure, sel, ferments lactiques',
    allergenes: 'Lait',
    conservation:
      'À conserver au réfrigérateur entre 4 et 8 °C et à consommer avant la date indiquée.',
    origine: 'ARIEGE',
    categorie: 'Fromages',
    labels: ['Bio', 'Récolté en montagne'],
  },
  {
    nom: "Miel de montagne d'Ariège",
    description:
      'Miel crémeux issu de ruches installées en altitude, au goût délicat de fleurs de prairies.',
    prix: 12.5,
    stock: 31,
    contenance: 500,
    unite: 'G',
    ingredients: 'Miel de montagne',
    allergenes: AUCUN,
    origine: 'ARIEGE',
    categorie: 'Miels et confitures',
    labels: ['Bio', '100% Naturel', 'Récolté en montagne'],
  },
  {
    nom: 'Saucisson sec de montagne',
    description:
      'Saucisson sec de porc fermier, séché plusieurs semaines à l’air des montagnes ariégeoises.',
    prix: 11.9,
    stock: 27,
    contenance: 300,
    unite: 'G',
    ingredients: 'Viande de porc, sel, poivre, ferments',
    allergenes: AUCUN,
    conservation:
      'À conserver dans un endroit frais et sec. Après entame, au réfrigérateur.',
    origine: 'ARIEGE',
    categorie: 'Charcuterie',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: "Jus de pomme pressé d'Ariège",
    description:
      'Pur jus de pommes de vergers ariégeois, pressé sur place et non filtré. Sans sucre ajouté.',
    prix: 4.8,
    stock: 55,
    contenance: 75,
    unite: 'CL',
    ingredients: 'Jus de pommes pressées',
    allergenes: AUCUN,
    conservation:
      'À conserver au frais après ouverture et à consommer sous 5 jours.',
    origine: 'ARIEGE',
    categorie: 'Boissons',
    labels: ['Bio', '100% Naturel', 'Sans conservateurs'],
  },
  {
    nom: 'Pommes de terre de montagne',
    description:
      'Pommes de terre cultivées en altitude, à la chair ferme et savoureuse, idéales à la vapeur ou rôties.',
    prix: 6.2,
    stock: 80,
    contenance: 2,
    unite: 'KG',
    ingredients: 'Pommes de terre',
    allergenes: AUCUN,
    origine: 'ARIEGE',
    categorie: 'Fruits et légumes',
    labels: ['Récolté en montagne', 'Producteur local'],
  },

  // ───────── PYRÉNÉES ─────────
  {
    nom: 'Tomme des Pyrénées fermière',
    description:
      'Tomme de vache au lait cru, à croûte naturelle et pâte souple aux arômes de noisette et de pâturage.',
    prix: 14.5,
    stock: 24,
    contenance: 450,
    unite: 'G',
    ingredients: 'Lait cru de vache, présure, sel, ferments lactiques',
    allergenes: 'Lait',
    conservation:
      'À conserver entre 4 et 8 °C. Sortir 30 minutes avant dégustation.',
    origine: 'PYRENEES',
    categorie: 'Fromages',
    labels: ['Récolté en montagne', 'Producteur local'],
  },
  {
    nom: 'Haricots tarbais',
    description:
      'Haricots blancs tendres et fondants, indispensables pour la garbure et le cassoulet.',
    prix: 9.2,
    stock: 36,
    contenance: 500,
    unite: 'G',
    ingredients: 'Haricots tarbais secs',
    allergenes: AUCUN,
    origine: 'PYRENEES',
    categorie: 'Épicerie salée',
    labels: ['Producteur local', '100% Naturel'],
  },
  {
    nom: "Piment d'Espelette moulu",
    description:
      'Piment doux et parfumé, moulu en poudre fine, qui relève viandes, poissons et omelettes.',
    prix: 6.9,
    stock: 3,
    contenance: 50,
    unite: 'G',
    ingredients: "Piment d'Espelette",
    allergenes: AUCUN,
    conservation: 'À conserver à l’abri de la lumière et de l’humidité.',
    origine: 'PYRENEES',
    categorie: 'Épicerie salée',
    labels: ['100% Naturel', 'Producteur local'],
  },
  {
    nom: 'Pâté de porc noir de Bigorre',
    description:
      'Pâté de porc noir de Bigorre, à la texture fine et au goût de noisette, élevé en plein air.',
    prix: 8.4,
    stock: 0,
    contenance: 180,
    unite: 'G',
    ingredients: 'Viande de porc noir, foie de porc, sel, poivre, oignon',
    allergenes: AUCUN,
    conservation:
      'À conserver au réfrigérateur après ouverture et à consommer sous 4 jours.',
    origine: 'PYRENEES',
    categorie: 'Charcuterie',
    labels: ['Recette artisanale', 'Producteur local'],
  },
  {
    nom: 'Miel de rhododendron des Pyrénées',
    description:
      'Miel clair et délicat, récolté en haute montagne au moment de la floraison des rhododendrons.',
    prix: 10.5,
    stock: 14,
    contenance: 250,
    unite: 'G',
    ingredients: 'Miel de rhododendron',
    allergenes: AUCUN,
    origine: 'PYRENEES',
    categorie: 'Miels et confitures',
    labels: ['Bio', 'Récolté en montagne', '100% Naturel'],
  },
];

function compter(valeurs: string[]): [string, number][] {
  const map = new Map<string, number>();
  for (const v of valeurs) map.set(v, (map.get(v) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
}

async function main() {
  // a) producteurs
  const producteurs = await prisma.producteur.findMany();
  if (producteurs.length === 0) {
    console.error('Aucun producteur en base : crée-en au moins un puis relance.');
    process.exit(1);
  }

  // d) images disponibles (vérifié avant toute écriture)
  const dossier = join(process.cwd(), 'uploads', 'produits');
  const images = (await readdir(dossier)).filter((f) =>
    /\.(png|jpe?g|webp|gif)$/i.test(f),
  );
  if (images.length === 0) {
    console.error(`Aucune image dans ${dossier} : impossible de continuer.`);
    process.exit(1);
  }

  // b) catégories
  const categories = new Map<string, string>();
  for (const nom of CATEGORIES) {
    const c = await prisma.categorie.upsert({
      where: { nom },
      update: {},
      create: { nom },
    });
    categories.set(nom, c.idCategorie);
  }

  // c) labels
  const labels = new Map<string, string>();
  for (const { nom, icone } of LABELS) {
    const l = await prisma.label.upsert({
      where: { nom },
      update: { icone },
      create: { nom, icone },
    });
    labels.set(nom, l.idLabel);
  }

  // e) produits
  const stats = { categorie: [] as string[], origine: [] as string[], label: [] as string[] };
  let i = 0;
  for (const p of PRODUITS) {
    const source = images[i % images.length];
    const nouveauNom = `${randomUUID()}${extname(source)}`;
    await copyFile(join(dossier, source), join(dossier, nouveauNom));

    const idCategorie = categories.get(p.categorie);
    if (!idCategorie) throw new Error(`Catégorie inconnue : ${p.categorie}`);

    await prisma.produit.create({
      data: {
        nom: p.nom,
        description: p.description,
        prixUnitaire: p.prix,
        stock: p.stock,
        photoUrl: `/uploads/produits/${nouveauNom}`,
        origine: p.origine,
        contenance: p.contenance,
        unite: p.unite,
        ingredients: p.ingredients,
        allergenes: p.allergenes,
        conservation: p.conservation,
        categorie: { connect: { idCategorie } },
        labels: {
          connect: p.labels.map((nom) => {
            const idLabel = labels.get(nom);
            if (!idLabel) throw new Error(`Label inconnu : ${nom}`);
            return { idLabel };
          }),
        },
        producteur: {
          connect: { idProducteur: producteurs[i % producteurs.length].idProducteur },
        },
      },
    });

    stats.categorie.push(p.categorie);
    stats.origine.push(p.origine);
    stats.label.push(...p.labels);
    i++;
  }

  // f) récapitulatif
  console.log(`\n${i} produits créés (${producteurs.length} producteur(s)).`);
  for (const [titre, valeurs] of [
    ['Par catégorie', stats.categorie],
    ['Par origine', stats.origine],
    ['Par label', stats.label],
  ] as const) {
    console.log(`\n${titre} :`);
    for (const [k, n] of compter(valeurs)) console.log(`  ${k.padEnd(24)} ${n}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
