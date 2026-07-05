import { IsString, IsNumber, IsOptional, IsArray, IsBoolean, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CoordinatesDto {
  @ApiProperty({
    description: 'Latitude coordinate',
    example: 18.5204
  })
  @IsNumber()
  @IsNotEmpty()
  lat: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: 73.8567
  })
  @IsNumber()
  @IsNotEmpty()
  lng: number;
}

export class PricePerHourDto {
  @ApiProperty({
    description: 'Price per hour for 2-wheeler vehicles',
    example: 10
  })
  @IsNumber()
  @IsNotEmpty()
  '2W': number;

  @ApiProperty({
    description: 'Price per hour for 4-wheeler vehicles',
    example: 20
  })
  @IsNumber()
  @IsNotEmpty()
  '4W': number;
}

export class CreateParkingAreaDto {
  @ApiProperty({
    description: 'Name of the parking area',
    example: 'Central Mall Parking'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Location description',
    example: 'FC Road, Pune'
  })
  @IsString()
  @IsNotEmpty()
  location: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the parking area',
    example: 'Multi-level parking facility with security'
  })
  @IsOptional()
  @IsString()
  description?: string;


  @ApiProperty({
    description: 'Total number of parking spaces',
    example: 100
  })
  @IsNumber()
  @IsNotEmpty()
  totalSpaces: number;

  @ApiProperty({
    description: 'Number of two-wheeler spaces',
    example: 40
  })
  @IsNumber()
  @IsNotEmpty()
  twoWheelerSpaces: number;

  @ApiProperty({
    description: 'Number of four-wheeler spaces',
    example: 60
  })
  @IsNumber()
  @IsNotEmpty()
  fourWheelerSpaces: number;

  @ApiPropertyOptional({
    description: 'Currently available parking spaces',
    example: 85
  })
  @IsOptional()
  @IsNumber()
  availableSpaces?: number;

  @ApiProperty({
    description: 'GPS coordinates of the parking area',
    type: CoordinatesDto
  })
  @ValidateNested()
  @Type(() => CoordinatesDto)
  @IsNotEmpty()
  coordinates: CoordinatesDto;

  @ApiProperty({
    description: 'Pricing structure per hour for different vehicle types',
    type: PricePerHourDto
  })
  @ValidateNested()
  @Type(() => PricePerHourDto)
  @IsNotEmpty()
  pricePerHour: PricePerHourDto;

  @ApiPropertyOptional({
    description: 'Available amenities',
    example: ['CCTV', 'Security Guard', 'Lighting'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional({
    description: 'Whether the parking area is currently active',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateParkingAreaDto {
  @ApiPropertyOptional({
    description: 'Name of the parking area',
    example: 'Central Mall Parking - Updated'
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Location description',
    example: 'FC Road, Pune - Near Metro Station'
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the parking area',
    example: 'Multi-level parking facility with enhanced security'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Total number of parking spaces',
    example: 120
  })
  @IsOptional()
  @IsNumber()
  totalSpaces?: number;

  @ApiPropertyOptional({
    description: 'Currently available parking spaces',
    example: 95
  })
  @IsOptional()
  @IsNumber()
  availableSpaces?: number;

  @ApiPropertyOptional({
    description: 'GPS coordinates of the parking area',
    type: CoordinatesDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CoordinatesDto)
  coordinates?: CoordinatesDto;

  @ApiPropertyOptional({
    description: 'Pricing structure per hour for different vehicle types',
    type: PricePerHourDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PricePerHourDto)
  pricePerHour?: PricePerHourDto;

  @ApiPropertyOptional({
    description: 'Available amenities',
    example: ['CCTV', 'Security Guard', 'Lighting', 'Car Wash'],
    type: [String]
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional({
    description: 'Whether the parking area is currently active',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
