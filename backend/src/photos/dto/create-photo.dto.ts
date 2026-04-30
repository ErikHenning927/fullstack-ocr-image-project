import { IsDateString, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreatePhotoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  employeeId!: string;

  @IsDateString()
  capturedAt!: string;

  @IsString()
  @IsNotEmpty()
  location!: string;

  @IsString()
  @IsNotEmpty()
  classification!: string;
}
