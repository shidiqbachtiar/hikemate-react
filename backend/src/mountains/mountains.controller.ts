import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { MountainsService } from './mountains.service.js';
import { CreateMountainDto } from './dto/create-mountain.dto.js';
import { UpdateMountainDto } from './dto/update-mountain.dto.js';

@Controller('mountains')
export class MountainsController {
  constructor(private readonly mountainsService: MountainsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createMountainDto: CreateMountainDto) {
    return this.mountainsService.create(createMountainDto);
  }

  @Get()
  findAll() {
    return this.mountainsService.findAll();
  }

  @Get('filter')
  filterByDifficulty(@Query('difficulty') difficulty: string) {
    return this.mountainsService.filterByDifficulty(difficulty);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mountainsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMountainDto: UpdateMountainDto,
  ) {
    return this.mountainsService.update(id, updateMountainDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.mountainsService.remove(id);
  }
}
