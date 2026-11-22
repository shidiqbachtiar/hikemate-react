import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMountainDto } from './dto/create-mountain.dto.js';
import { UpdateMountainDto } from './dto/update-mountain.dto.js';

@Injectable()
export class MountainsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createMountainDto: CreateMountainDto) {
    const savedMountain = await this.prisma.mountain.create({
      data: createMountainDto,
    });

    return {
      message: 'Mountain successfully created',
      data: savedMountain,
    };
  }

  async findAll() {
    return this.prisma.mountain.findMany();
  }

  async findOne(id: number) {
    const mountain = await this.prisma.mountain.findUnique({
      where: { id },
    });

    if (!mountain) {
      throw new NotFoundException(`Mountain with ID ${id} not found`);
    }

    return mountain;
  }

  async update(id: number, updateMountainDto: UpdateMountainDto) {
    await this.findOne(id);

    const updatedMountain = await this.prisma.mountain.update({
      where: { id },
      data: updateMountainDto,
    });

    return {
      message: 'Mountain successfully updated',
      data: updatedMountain,
    };
  }

  async remove(id: number) {
    const mountain = await this.findOne(id);

    await this.prisma.mountain.delete({
      where: { id },
    });

    return {
      message: 'Mountain successfully deleted',
      data: mountain,
    };
  }

  async filterByDifficulty(difficulty: string) {
    return this.prisma.mountain.findMany({
      where: {
        difficulty: {
          equals: difficulty,
          mode: 'insensitive',
        },
      },
    });
  }
}