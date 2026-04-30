import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import FormData = require('form-data');
import { Repository } from 'typeorm';

import { CreatePhotoDto } from './dto/create-photo.dto';
import { QueryPhotosDto } from './dto/query-photos.dto';
import { SerialData } from './serial-data.entity';

@Injectable()
export class PhotosService implements OnModuleInit {
  private readonly logger = new Logger(PhotosService.name);

  constructor(
    @InjectRepository(SerialData)
    private readonly repository: Repository<SerialData>,
  ) {}

  async onModuleInit() {
    await this.ensureTableExists();
  }

  private async ensureTableExists() {
    try {
      this.logger.log('Verificando se a tabela serial_data existe...');
      
      // Verifica se a tabela existe no SQL Server e cria/atualiza
      // Adicionando matricula e created_at
      await this.repository.query(`
        IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND type in (N'U'))
        BEGIN
          CREATE TABLE [serial_data] (
            [id] int IDENTITY(1,1) NOT NULL,
            [brand] varchar(120),
            [product_name] varchar(255),
            [model] varchar(120),
            [voltage_v] int,
            [power_w] int,
            [frequency_hz] int,
            [registration_code] varchar(64),
            [serial_number] varchar(128),
            [country_of_origin] varchar(120),
            [matricula] varchar(40),
            [location] varchar(10),
            [classification] varchar(20),
            [active] int,
            [created_at] datetime DEFAULT GETDATE(),
            [image] varbinary(max),
            CONSTRAINT [PK_serial_data] PRIMARY KEY CLUSTERED ([id] ASC)
          )
        END
        ELSE
        BEGIN
          -- Garante que as novas colunas existam se a tabela ja foi criada antes
          IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'matricula')
          BEGIN
            ALTER TABLE [serial_data] ADD [matricula] varchar(40)
          END
          
          IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'created_at')
          BEGIN
            ALTER TABLE [serial_data] ADD [created_at] datetime DEFAULT GETDATE()
          END

          IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'location')
          BEGIN
            ALTER TABLE [serial_data] ADD [location] varchar(10)
          END

          IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'classification')
          BEGIN
            ALTER TABLE [serial_data] ADD [classification] varchar(20)
          END

          IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[serial_data]') AND name = 'active')
          BEGIN
            ALTER TABLE [serial_data] ADD [active] int
          END
        END
      `);
      
      this.logger.log('Tabela serial_data pronta e atualizada.');
    } catch (error) {
      this.logger.error('Erro ao verificar/criar/atualizar tabela', error);
    }
  }

  async create(dto: CreatePhotoDto, file: Express.Multer.File) {
    try {
      this.logger.log(`Iniciando processamento de imagem para matricula: ${dto.employeeId}`);

      let ocrData: any = {};
      try {
        const formData = new FormData();
        formData.append('file', file.buffer, {
          filename: file.originalname || 'image.jpg',
          contentType: file.mimetype,
        });

        const ocrUrl = process.env.SERIAL_IMAGE_URL || 'http://localhost:10000/serial-image';
        this.logger.log(`Chamando OCR em: ${ocrUrl}`);

        const response = await axios.post(
          ocrUrl,
          formData,
          {
            headers: {
              ...formData.getHeaders(),
            },
          },
        );

        if (response.data && response.data.extracted_data) {
          ocrData = response.data.extracted_data;
          this.logger.log('OCR concluído com sucesso.');
        }
      } catch (ocrError) {
        this.logger.error('Erro ao chamar o serviço de OCR. Salvando apenas a imagem.', ocrError);
      }

      const serialData = this.repository.create({
        image: file.buffer,
        matricula: dto.employeeId,
        location: dto.location,
        classification: dto.classification,
        active: 1,
        brand: ocrData.brand || 'Não identificado',
        productName: ocrData.product_name || 'Não identificado',
        model: ocrData.model,
        voltageV: ocrData.voltage_v ? parseInt(ocrData.voltage_v) : undefined,
        powerW: ocrData.power_w ? parseInt(ocrData.power_w) : undefined,
        frequencyHz: ocrData.frequency_hz ? parseInt(ocrData.frequency_hz) : undefined,
        registrationCode: ocrData.registration_code,
        serialNumber: ocrData.serial_number,
        countryOfOrigin: ocrData.country_of_origin,
      });

      const saved = await this.repository.save(serialData);

      return {
        success: true,
        message: 'Imagem processada e salva no banco',
        id: saved.id,
      };
    } catch (error: any) {
      this.logger.error('Erro ao salvar no banco', error?.stack);
      throw error;
    }
  }

  async findImage(id: number) {
    const photo = await this.repository.findOne({
      where: { id },
      select: ['image', 'id']
    });
    return photo?.image;
  }

  async findAll(query: QueryPhotosDto) {
    const qb = this.repository.createQueryBuilder('photo')
      .select([
        'photo.id',
        'photo.brand',
        'photo.productName',
        'photo.model',
        'photo.registrationCode',
        'photo.serialNumber',
        'photo.matricula',
        'photo.location',
        'photo.classification',
        'photo.createdAt'
      ])
      .where('photo.active = 1')
      .orderBy('photo.createdAt', 'DESC');

    if (query.year) {
      qb.andWhere('YEAR(photo.createdAt) = :year', { year: query.year }); 
    }

    if (query.month) {
      qb.andWhere('MONTH(photo.createdAt) = :month', { month: query.month });
    }

    if (query.startDate) {
      qb.andWhere('photo.createdAt >= :startDate', { startDate: query.startDate });
    }

    if (query.endDate) {
      // Adiciona o final do dia para incluir registros na data final
      qb.andWhere('photo.createdAt <= :endDate', { endDate: `${query.endDate} 23:59:59` });
    }

    const data = await qb.getMany();
    
    return data;
  }

  async remove(id: number) {
    await this.repository.update(id, { active: 0 });
    return { success: true };
  }

  async removeMultiple(ids: number[]) {
    if (!ids || ids.length === 0) return { success: true };
    await this.repository.update(ids, { active: 0 });
    return { success: true };
  }

  async removeAll() {
    await this.repository.update({ active: 1 }, { active: 0 });
    return { success: true };
  }
}

