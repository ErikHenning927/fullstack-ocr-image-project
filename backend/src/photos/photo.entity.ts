import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('photos')
export class Photo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 40 })
  employeeId!: string;

  @Column({ type: 'text' })
  imageBase64!: string;

  @Column({ type: 'datetime' })
  capturedAt!: Date;

  @CreateDateColumn({ type: 'datetime' })
  createdAt!: Date;
}
