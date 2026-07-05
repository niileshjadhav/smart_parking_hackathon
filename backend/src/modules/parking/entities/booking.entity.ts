import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @ApiProperty({
    description: 'Unique identifier for the booking',
    example: '64f1a2b3c4d5e6f7g8h9i0j3'
  })
  _id: string;

  @ApiProperty({
    description: 'Reference to the user who made the booking',
    example: '64f1a2b3c4d5e6f7g8h9i0j0'
  })
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @ApiProperty({
    description: 'Reference to the parking area',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @Prop({ type: Types.ObjectId, ref: 'ParkingArea', required: true })
  areaId: Types.ObjectId;

  @ApiProperty({
    description: 'Reference to the specific parking space',
    example: '64f1a2b3c4d5e6f7g8h9i0j2'
  })
  @Prop({ type: Types.ObjectId, ref: 'ParkingSpace', required: true })
  spaceId: Types.ObjectId;

  @ApiProperty({
    description: 'Vehicle registration number',
    example: 'MH12AB1234'
  })
  @Prop({ required: true })
  vehicleNumber: string;

  @ApiProperty({
    description: 'Type of vehicle',
    enum: ['2W', '4W'],
    example: '4W'
  })
  @Prop({ required: true, enum: ['2W', '4W'] })
  vehicleType: string;

  @ApiProperty({
    description: 'Booking start time',
    example: '2023-09-01T10:00:00.000Z'
  })
  @Prop({ required: true })
  startTime: Date;

  @ApiProperty({
    description: 'Booking end time',
    example: '2023-09-01T12:00:00.000Z'
  })
  @Prop({ required: true })
  endTime: Date;

  @ApiPropertyOptional({
    description: 'Actual parking start time (when user starts parking)',
    example: '2023-09-01T10:05:00.000Z'
  })
  @Prop()
  actualStartTime: Date;

  @ApiPropertyOptional({
    description: 'Actual parking end time (when user ends parking)',
    example: '2023-09-01T12:10:00.000Z'
  })
  @Prop()
  actualEndTime: Date;

  @ApiProperty({
    description: 'Total cost of the booking in rupees',
    example: 40
  })
  @Prop({ required: true })
  totalCost: number;

  @ApiPropertyOptional({
    description: 'Final calculated cost based on actual parking duration',
    example: 45
  })
  @Prop()
  finalCost: number;

  @ApiProperty({
    description: 'Current status of the booking',
    enum: ['active', 'completed', 'cancelled', 'parked', 'payment_pending'],
    example: 'active',
    default: 'active'
  })
  @Prop({ required: true, enum: ['active', 'completed', 'cancelled', 'parked', 'payment_pending'], default: 'active' })
  status: string;

  @ApiProperty({
    description: 'Payment status of the booking',
    enum: ['pending', 'paid', 'failed'],
    example: 'paid',
    default: 'pending'
  })
  @Prop({ required: true, enum: ['pending', 'paid', 'failed'], default: 'pending' })
  paymentStatus: string;

  @ApiProperty({
    description: 'Payment method used for the booking',
    enum: ['card', 'cash', 'upi', 'wallet'],
    example: 'upi',
    default: 'card'
  })
  @Prop({ enum: ['card', 'cash', 'upi', 'wallet'], default: 'card' })
  paymentMethod: string;

  @ApiPropertyOptional({
    description: 'Additional notes for the booking',
    example: 'Parking near entrance required'
  })
  @Prop()
  notes: string;

  @ApiProperty({
    description: 'Timestamp when the booking was created',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the booking was last updated',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
