import { Transform, Type  } from "class-transformer"
import { IsNotEmpty, MinLength, MaxLength, IsString, IsNumber, IsPositive, Max, IsInt, Min, IsEnum, IsOptional, IsUUID, IsArray } from "class-validator"
import { UniteMesure, Origine } from "@prisma/client"

export class CreateProduitDto {

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,)
  @IsString()
  @IsNotEmpty({message:'Le nom est requis'})
  @MinLength(3,{message:'Le nom doit contenir au moin 3 caractères'})
  @MaxLength(100,{message:'Le nom doit contenir au plus 100 caractères'})
  nom: string

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,)
  @IsString()
  @IsNotEmpty({message:'La description est requise'})
  @MinLength(3,{message:'La description doit contenir au moin 3 caractères'})
  @MaxLength(255,{message:'La description doit contenir au plus 255 caractères'})
  description: string
  
  @Type(() => Number)
  @IsNumber({maxDecimalPlaces: 2},{message:'Le prix unitaire doit être un nombre avec au plus 2 décimales'})
  @IsPositive({message:'Le prix unitaire doit être supérieur à 0'})
  @Max(99999999.99,{message:'Le prix unitaire doit être inférieur ou égal à 99999999.99'}) // limite du Decimal(10, 2) du schéma : 8 chiffres avant la virgule, 2 après
  prixUnitaire: number
  
  @Type(() => Number)
  @IsInt({message:'Le stock doit être un nombre entier'})
  @Min(0,{message:'Le stock ne peut pas être négatif'})
  stock: number

  @Type(() => Number)
  @IsNumber({maxDecimalPlaces: 2},{message:'La contenance doit être un nombre avec au plus 2 décimales'})
  @IsPositive({message:'La contenance doit être supérieure à 0'})
  @Max(99999999.99,{message:'La contenance doit être inférieure ou égale à 99999999.99'}) // limite du Decimal(10, 2) du schéma
  contenance: number

  @IsEnum(UniteMesure,{message:'L\'unité doit être CL, L, G, KG ou PIECE'})
  unite: UniteMesure

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,)
  @IsString()
  @IsNotEmpty({message:'Les ingrédients sont requis'})
  ingredients: string

  @IsEnum(Origine,{message:'L\'origine est invalide'})
  origine: Origine

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,)
  @IsString()
  @IsNotEmpty({message:'Les allergènes sont requis'})
  allergenes: string

  // optionnel : peut être absent (ou vide) dans la requête
  @Transform(({ value }) =>
    typeof value === 'string' ? (value.trim() === '' ? undefined : value.trim()) : value,)
  @IsOptional()
  @IsString()
  conservation?: string

  @IsUUID('all',{message:'L\'identifiant de la catégorie est invalide'})
  idCategorie: string

  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : Array.isArray(value) ? value : [value]))
  @IsArray()
  @IsUUID('all',{each:true,message:'Identifiant de label invalide'})
  idLabels?: string[]

}
// ici on retire idProduit car la base le genere elle meme grace au @default(uuid())
// et idProducteur car il est retrouve cote serveur a partir du token, jamais envoye par le client
