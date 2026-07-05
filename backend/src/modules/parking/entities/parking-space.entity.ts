import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type ParkingSpaceDocument = ParkingSpace & Document;

@Schema({ timestamps: true })
export class ParkingSpace {
  @ApiProperty({
    description: 'Unique identifier for the parking space',
    example: '64f1a2b3c4d5e6f7g8h9i0j2'
  })
  _id: string;

  @ApiProperty({
    description: 'Space number/identifier',
    example: '4W-001'
  })
  @Prop({ required: true })
  number: string;

  @ApiProperty({
    description: 'Type of vehicle allowed in this space',
    enum: ['2W', '4W'],
    example: '4W'
  })
  @Prop({ required: true, enum: ['2W', '4W'] })
  vehicleType: string;

  @ApiProperty({
    description: 'Current status of the parking space',
    enum: ['available', 'occupied', 'reserved', 'maintenance'],
    example: 'available'
  })
  @Prop({ required: true, enum: ['available', 'occupied', 'reserved', 'maintenance'] })
  status: string;

  @ApiProperty({
    description: 'Reference to the parking area this space belongs to',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @Prop({ type: Types.ObjectId, ref: 'ParkingArea', required: true })
  areaId: Types.ObjectId;

  @ApiPropertyOptional({
    description: 'Section within the parking area (e.g., A, B, C)',
    example: 'A'
  })
  @Prop()
  section: string;

  @ApiPropertyOptional({
    description: 'Floor number in multi-level parking',
    example: 1
  })
  @Prop()
  floor: number;

  @ApiProperty({
    description: 'Price per hour for this parking space',
    example: 20
  })
  @Prop({ required: true })
  pricePerHour: number;

  @ApiProperty({
    description: 'Whether the parking space is currently active',
    example: true,
    default: true
  })
  @Prop({ default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Timestamp when the space was created',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the space was last updated',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export const ParkingSpaceSchema = SchemaFactory.createForClass(ParkingSpace);
