import { Module } from '@nestjs/common';
import { MountainsModule } from './mountains/mountains.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [PrismaModule, MountainsModule],
})
export class AppModule {}