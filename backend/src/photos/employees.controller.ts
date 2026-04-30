import { Controller, Get, Query, NotFoundException } from '@nestjs/common';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get('check')
  async checkEmployee(@Query('id') id: string) {
    const result = await this.employeesService.checkEmployee(id);

    if (!result || result.length === 0) {
      throw new NotFoundException('Matrícula não encontrada.');
    }

    return result[0];
  }
}
