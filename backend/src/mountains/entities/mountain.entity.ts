
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
  } from 'typeorm';
  
  @Entity('mountains')
  export class MountainEntity {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    name: string;
  
    @Column()
    location: string;
  
    @Column()
    elevation: number;
  
    @Column()
    difficulty: string;
  
    @Column({ type: 'text' })
    description: string;
  }
  