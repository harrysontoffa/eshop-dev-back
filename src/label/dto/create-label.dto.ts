import { Transform  } from "class-transformer"
import { IsNotEmpty, MinLength, MaxLength, IsString, IsOptional } from "class-validator"

export class CreateLabelDto {

   @Transform(({ value }) =>
      typeof value === 'string' ? value.trim().charAt(0).toUpperCase() + value.trim().slice(1).toLowerCase() : value,)
    @IsString()
    @IsNotEmpty({message:'Le nom est requis'})
    @MinLength(3,{message:'Le nom doit contenir au moin 3 caractères'})
    @MaxLength(100,{message:'Le nom doit contenir au plus 100 caractères'})
    nom:  string

    @IsOptional()
    @IsString()
    icone?: string

}
