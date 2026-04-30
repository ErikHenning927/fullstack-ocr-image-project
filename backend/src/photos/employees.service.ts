import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
export class EmployeesService implements OnModuleInit {
  private readonly logger = new Logger(EmployeesService.name);

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    await this.ensureTableExists();
  }

  private async ensureTableExists() {
    try {
      this.logger.log('Verificando se a tabela employees existe...');

      await this.dataSource.query(`
        IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[employees]') AND type in (N'U'))
        BEGIN
          CREATE TABLE [employees] (
            [id] int IDENTITY(1,1) NOT NULL,
            [matricula] varchar(40) NOT NULL,
            [nome] varchar(255) NOT NULL,
            [created_at] datetime DEFAULT GETDATE(),
            CONSTRAINT [PK_employees] PRIMARY KEY CLUSTERED ([id] ASC)
          )
        END
      `);

      this.logger.log('Tabela employees pronta.');
    } catch (error) {
      this.logger.error('Erro ao verificar/criar tabela employees', error);
    }
  }

  async checkEmployee(matricula: string) {
    return await this.dataSource.query(
      'SELECT matricula, nome FROM dbo.employees WHERE matricula = @0',
      [matricula],
    );
  }
}
