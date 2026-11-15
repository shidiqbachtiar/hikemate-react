
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MountainsModule } from './mountains/mountains.module.js';
import { MountainEntity } from './mountains/entities/mountain.entity.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'hikemate_db',
      entities: [MountainEntity],
      synchronize: true,
    }),
    MountainsModule,
  ],
})
export class AppModule {}
