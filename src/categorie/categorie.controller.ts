import { Controller, Get, Post, Body, Patch, Param, Delete,UseGuards ,ParseUUIDPipe} from '@nestjs/common';
import { CategorieService } from './categorie.service';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
// import type { RequeteAuthentifiee } from '../auth/interfaces/requete-authentifiee.interface';
@Controller('categorie')
export class CategorieController {
  constructor(private readonly categorieService: CategorieService) {}


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  async create(@Body() createCategorieDto: CreateCategorieDto) {
    return await this.categorieService.create(createCategorieDto);
  }

  @Get()
   async findAll() {
    return await this.categorieService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.categorieService.findOne(id);
  }
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  async update(@Param('id',ParseUUIDPipe) id: string, @Body() updateCategorieDto: UpdateCategorieDto) {
    return await this.categorieService.update(id, updateCategorieDto);
  }


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  async remove(@Param('id',ParseUUIDPipe) id: string) {
    return await this.categorieService.remove(id);
  }
}
