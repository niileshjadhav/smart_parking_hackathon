import { IsString, IsNumber, IsDateString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum VehicleType {
  TWO_WHEELER = '2W',
  FOUR_WHEELER = '4W'
}

export enum BookingStatus {
  ACTIVE = 'active',
  PARKED = 'parked',
  PAYMENT_PENDING = 'payment_pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  FAILED = 'failed'
}

export enum PaymentMethod {
  CARD = 'card',
  CASH = 'cash',
  UPI = 'upi',
  WALLET = 'wallet'
}

export class CreateBookingDto {
  @ApiPropertyOptional({
    description: 'Stripe payment intent ID (required for payment validation)',
    example: 'pi_3RvI1fFIzBRplGgo1a2b3c4d'
  })
  @IsOptional()
  @IsString()
  paymentIntentId?: string;
  @ApiProperty({
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @IsString()
  areaId: string;

  @ApiPropertyOptional({
    description: 'Parking space unique identifier (optional - will auto-assign if not provided)',
    example: '64f1a2b3c4d5e6f7g8h9i0j2'
  })
  @IsOptional()
  @IsString()
  spaceId?: string;

  @ApiProperty({
    description: 'Vehicle registration number',
    example: 'MH12AB1234'
  })
  @IsString()
  vehicleNumber: string;

  @ApiProperty({
    description: 'Type of vehicle',
    enum: VehicleType,
    example: VehicleType.FOUR_WHEELER
  })
  @IsEnum(['2W', '4W'])
  vehicleType: string;

  @ApiPropertyOptional({
    description: 'Booking start time (ISO 8601 format) - defaults to now',
    example: '2023-09-01T10:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  startTime?: string;

  @ApiPropertyOptional({
    description: 'Booking end time (ISO 8601 format) - calculated from duration if not provided',
    example: '2023-09-01T12:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Duration in hours (used to calculate end time if endTime not provided)',
    example: 2
  })
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional({
    description: 'Total cost of the booking in rupees (calculated if not provided)',
    example: 40
  })
  @IsOptional()
  @IsNumber()
  totalCost?: number;

  @ApiPropertyOptional({
    description: 'Payment method used',
    enum: PaymentMethod,
    example: PaymentMethod.UPI
  })
  @IsOptional()
  @IsEnum(['card', 'cash', 'upi', 'wallet'])
  paymentMethod?: string;

  @ApiPropertyOptional({
    description: 'Additional notes for the booking',
    example: 'Parking near entrance required'
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateBookingDto {
  @ApiPropertyOptional({
    description: 'Booking status',
    enum: BookingStatus,
    example: BookingStatus.COMPLETED
  })
  @IsOptional()
  @IsEnum(['active', 'parked', 'payment_pending', 'completed', 'cancelled'])
  status?: string;

  @ApiPropertyOptional({
    description: 'Payment status',
    enum: PaymentStatus,
    example: PaymentStatus.PAID
  })
  @IsOptional()
  @IsEnum(['pending', 'paid', 'failed'])
  paymentStatus?: string;

  @ApiPropertyOptional({
    description: 'Updated end time (ISO 8601 format)',
    example: '2023-09-01T13:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Updated notes for the booking',
    example: 'Extended parking duration'
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class StartParkingDto {
  @ApiProperty({
    description: 'Actual parking start time (ISO 8601 format)',
    example: '2023-09-01T10:05:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  actualStartTime?: string;
}

export class EndParkingDto {
  @ApiProperty({
    description: 'Actual parking end time (ISO 8601 format)',
    example: '2023-09-01T12:10:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  actualEndTime?: string;

  @ApiPropertyOptional({
    description: 'Payment method for final payment',
    enum: PaymentMethod,
    example: PaymentMethod.UPI
  })
  @IsOptional()
  @IsEnum(['card', 'cash', 'upi', 'wallet'])
  paymentMethod?: string;
}
