
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { MountainsController } from './mountains.controller.js';
import { MountainsService } from './mountains.service.js';
import { MountainEntity } from './entities/mountain.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([MountainEntity]),
  ],
  controllers: [MountainsController],
  providers: [MountainsService],
})
export class MountainsModule {}
