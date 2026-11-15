
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MountainEntity } from './entities/mountain.entity.js';
import { CreateMountainDto } from './dto/create-mountain.dto.js';
import { UpdateMountainDto } from './dto/update-mountain.dto.js';

@Injectable()
export class MountainsService {
  constructor(
    @InjectRepository(MountainEntity)
    private readonly mountainRepository: Repository<MountainEntity>,
  ) {}

  // CREATE
  async create(createMountainDto: CreateMountainDto) {
    const mountain = this.mountainRepository.create(createMountainDto);

    const savedMountain = await this.mountainRepository.save(mountain);

    return {
      message: 'Mountain successfully created',
      data: savedMountain,
    };
  }

  // READ ALL
  async findAll() {
    return this.mountainRepository.find();
  }

  // READ ONE
  async findOne(id: number) {
    const mountain = await this.mountainRepository.findOneBy({ id });

    if (!mountain) {
      throw new NotFoundException(`Mountain with ID ${id} not found`);
    }

    return mountain;
  }

  // UPDATE
  async update(id: number, updateMountainDto: UpdateMountainDto) {
    const mountain = await this.findOne(id);

    Object.assign(mountain, updateMountainDto);

    const updatedMountain = await this.mountainRepository.save(mountain);

    return {
      message: 'Mountain successfully updated',
      data: updatedMountain,
    };
  }

  // DELETE
  async remove(id: number) {
    const mountain = await this.findOne(id);

    await this.mountainRepository.remove(mountain);

    return {
      message: 'Mountain successfully deleted',
      data: mountain,
    };
  }
}
