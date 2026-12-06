import {
  Injectable,
  Logger,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { PrismaService } from '../prisma/prisma.service';

import { Prisma, Label } from '@prisma/client';

@Injectable()
export class LabelService {
  private readonly logger = new Logger(LabelService.name);
  constructor(private readonly prisma: PrismaService) {}

  async create(createLabelDto: CreateLabelDto): Promise<Label> {
    try {
      return await this.prisma.label.create({
        data: {
          nom: createLabelDto.nom,
          icone: createLabelDto.icone,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Un label avec ce nom existe déjà.');
      }
      this.logger.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la creation du label',
      );
    }
  }

  async findAll(): Promise<Label[]> {
    try {
      return await this.prisma.label.findMany();
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la récupération de la liste des labels',
      );
    }
  }

  async findOne(idLabel: string): Promise<Label> {
    try {
      const label = await this.prisma.label.findUnique({
        where: { idLabel },
      });
      if (!label) {
        throw new NotFoundException(
          `Le label avec l'identifiant ${idLabel} n'existe pas`,
        );
      }
      return label;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(error);
      throw new InternalServerErrorException(
        `Erreur lors de la recuperation du label avec l'identifiant ${idLabel}`,
      );
    }
  }

  async update(
    idLabel: string,
    updateLabelDto: UpdateLabelDto,
  ): Promise<Label> {
    try {
      return await this.prisma.label.update({
        where: { idLabel },
        data: updateLabelDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Le label avec l'identifiant ${idLabel} n'existe pas`,
        );
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Un label avec ce nom existe déjà.');
      }
      this.logger.error(error);
      throw new InternalServerErrorException(
        `Erreur lors de la mise a jour du label avec l'identifiant ${idLabel}`,
      );
    }
  }

  async remove(idLabel: string) {
    try {
      await this.prisma.label.delete({
        where: { idLabel },
      });
      return { message: `label avec l'identifiant ${idLabel} supprimé avec succès` };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Le label avec l'identifiant ${idLabel} n'existe pas`,
        );
      }
      this.logger.error(error);
      throw new InternalServerErrorException(
        `Erreur lors de la suppression du label avec l'identifiant ${idLabel}`,
      );
    }
  }
}
