import {
  Injectable,
  Logger,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';
import { PrismaService } from '../prisma/prisma.service';

import { Prisma, Categorie } from '@prisma/client';

@Injectable()
export class CategorieService {
  private readonly logger = new Logger(CategorieService.name);
  constructor(private readonly prisma: PrismaService) {}

  async create(createCategorieDto: CreateCategorieDto): Promise<Categorie> {
    try {
      return await this.prisma.categorie.create({
        data: {
          nom: createCategorieDto.nom,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Une catégorie avec ce nom existe déjà.');
      }
      this.logger.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la creation de la catégorie',
      );
    }
  }

  async findAll(): Promise<Categorie[]> {
    try {
      return await this.prisma.categorie.findMany();
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la récupération de la liste des catégories',
      );
    }
  }

  async findOne(idCategorie: string): Promise<Categorie> {
    try {
      const categorie = await this.prisma.categorie.findUnique({
        where: { idCategorie },
      });
      if (!categorie) {
        throw new NotFoundException(
          `la catégorie avec l\'identifiant ${idCategorie} n\'existe pas`,
        );
      }
      return categorie;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(error);
      throw new InternalServerErrorException(
        `Erreur lors de la recuperaction de La catégorie avec  l\'identifiant ${idCategorie}`,
      );
    }
  }

  async update(
    idCategorie: string,
    updateCategorieDto: UpdateCategorieDto,
  ): Promise<Categorie> {
    try {
      return await this.prisma.categorie.update({
        where: { idCategorie },
        data: updateCategorieDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `La catégorie avec l'identifiant ${idCategorie} n'existe pas`,
        );
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Une catégorie avec ce nom existe déjà.');
      }
      this.logger.error(error);
      throw new InternalServerErrorException(
        `Erreur lors de la mise a jour  de la catégorie avec  l\'identifiant ${idCategorie}`,
      );
    }
  }

  async remove(idCategorie: string) {
    try {
      await this.prisma.categorie.delete({
        where:{idCategorie}
      })
      return {message:`catégorie avec l\'identifiant ${idCategorie} supprimée avec succès `}
      
    } catch (error) {
      if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025'){
              throw new NotFoundException(`La catégorie avec l'identifiant ${idCategorie} n'existe pas`)
            }
            if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003'){
              throw new ConflictException(`Impossible de supprimer cette catégorie : des produits y sont encore rattachés`)
            }
            this.logger.error(error)
              throw new InternalServerErrorException(`Erreur lors de la suppression de La catégorie avec  l\'identifiant ${idCategorie}`)
    }
  }
}
