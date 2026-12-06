import { Controller, Get, Post, Body, Patch, Param, Delete,UseGuards ,ParseUUIDPipe} from '@nestjs/common';
import { LabelService } from './label.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
@Controller('label')
export class LabelController {
  constructor(private readonly labelService: LabelService) {}


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  async create(@Body() createLabelDto: CreateLabelDto) {
    return await this.labelService.create(createLabelDto);
  }

  @Get()
   async findAll() {
    return await this.labelService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.labelService.findOne(id);
  }
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  async update(@Param('id',ParseUUIDPipe) id: string, @Body() updateLabelDto: UpdateLabelDto) {
    return await this.labelService.update(id, updateLabelDto);
  }


  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  async remove(@Param('id',ParseUUIDPipe) id: string) {
    return await this.labelService.remove(id);
  }
}
