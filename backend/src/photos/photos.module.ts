import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SerialData } from './serial-data.entity';
import { PhotosController } from './photos.controller';
import { EmployeesController } from './employees.controller';
import { PhotosService } from './photos.service';
import { EmployeesService } from './employees.service';

@Module({
  imports: [TypeOrmModule.forFeature([SerialData])],
  controllers: [PhotosController, EmployeesController],
  providers: [PhotosService, EmployeesService],
})
export class PhotosModule {}
