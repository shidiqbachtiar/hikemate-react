import { Module } from '@nestjs/common';

import { MountainsController } from './mountains.controller.js';
import { MountainsService } from './mountains.service.js';

@Module({
  controllers: [MountainsController],
  providers: [MountainsService],
})
export class MountainsModule {}