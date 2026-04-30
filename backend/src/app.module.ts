import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

import { SerialData } from './photos/serial-data.entity';
import { PhotosModule } from './photos/photos.module';

dotenv.config();

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mssql',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '1433'),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [SerialData],
      synchronize: false, // Desativado para evitar erro se a tabela já existir
      options: {
        encrypt: true,
        trustServerCertificate: true,
      },
    }),
    PhotosModule,
  ],
})
export class AppModule {}
