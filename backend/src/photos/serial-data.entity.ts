import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('serial_data')
export class SerialData {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'brand', type: 'varchar', length: 120, nullable: true })
  brand?: string;

  @Column({ name: 'product_name', type: 'varchar', length: 255, nullable: true })
  productName?: string;

  @Column({ name: 'model', type: 'varchar', length: 120, nullable: true })
  model?: string;

  @Column({ name: 'voltage_v', type: 'int', nullable: true })
  voltageV?: number;

  @Column({ name: 'power_w', type: 'int', nullable: true })
  powerW?: number;

  @Column({ name: 'frequency_hz', type: 'int', nullable: true })
  frequencyHz?: number;

  @Column({ name: 'registration_code', type: 'varchar', length: 64, nullable: true })
  registrationCode?: string;

  @Column({ name: 'serial_number', type: 'varchar', length: 128, nullable: true })
  serialNumber?: string;

  @Column({ name: 'country_of_origin', type: 'varchar', length: 120, nullable: true })
  countryOfOrigin?: string;

  @Column({ name: 'matricula', type: 'varchar', length: 40, nullable: true })
  matricula?: string;

  @Column({ name: 'created_at', type: 'datetime', default: () => 'GETDATE()' })
  createdAt?: Date;

  @Column({ name: 'image', type: 'varbinary', length: 'max', nullable: true })
  image?: Buffer;

  @Column({ name: 'location', type: 'varchar', length: 10, nullable: true })
  location?: string;

  @Column({ name: 'classification', type: 'varchar', length: 20, nullable: true })
  classification?: string;

  @Column({ name: 'active', type: 'int', default: 1, nullable: true })
  active?: number;
}
