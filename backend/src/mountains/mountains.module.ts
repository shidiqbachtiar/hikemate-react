import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';

import { MountainsController } from './mountains.controller.js';
import { MountainsService } from './mountains.service.js';

@Module({
  imports: [AuthModule],
  controllers: [MountainsController],
  providers: [MountainsService],
})
export class MountainsModule {}
