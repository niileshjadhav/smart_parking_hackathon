import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type ParkingAreaDocument = ParkingArea & Document;

@Schema({ timestamps: true })
export class ParkingArea {
  @ApiProperty({
    description: 'Unique identifier for the parking area',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  _id: string;

  @ApiProperty({
    description: 'Name of the parking area',
    example: 'Central Mall Parking'
  })
  @Prop({ required: true })
  name: string;

  @ApiProperty({
    description: 'Location description of the parking area',
    example: 'FC Road, Pune'
  })
  @Prop({ required: true })
  location: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the parking area',
    example: 'Multi-level parking facility with security'
  })
  @Prop()
  description: string;

  @ApiProperty({
    description: 'Total number of parking spaces in the area',
    example: 100
  })
  @Prop({ required: true })
  totalSpaces: number;

  @ApiProperty({
    description: 'Number of two-wheeler spaces',
    example: 40
  })
  @Prop({ required: true })
  twoWheelerSpaces: number;

  @ApiProperty({
    description: 'Number of four-wheeler spaces',
    example: 60
  })
  @Prop({ required: true })
  fourWheelerSpaces: number;

  @ApiProperty({
    description: 'Currently available parking spaces',
    example: 85
  })
  @Prop({ default: 0 })
  availableSpaces: number;

  @ApiProperty({
    description: 'GPS coordinates of the parking area',
    example: { lat: 18.5204, lng: 73.8567 }
  })
  @Prop({
    type: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    required: true
  })
  coordinates: {
    lat: number;
    lng: number;
  };

  @ApiProperty({
    description: 'Pricing structure per hour for different vehicle types',
    example: { '2W': 10, '4W': 20 }
  })
  @Prop({
    type: {
      '2W': { type: Number, required: true },
      '4W': { type: Number, required: true }
    },
    required: true
  })
  pricePerHour: {
    '2W': number;
    '4W': number;
  };

  @ApiPropertyOptional({
    description: 'Available amenities in the parking area',
    example: ['CCTV', 'Security Guard', 'Lighting'],
    type: [String]
  })
  @Prop({ type: [String], default: [] })
  amenities: string[];

  @ApiProperty({
    description: 'Whether the parking area is currently active',
    example: true,
    default: true
  })
  @Prop({ default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Timestamp when the area was created',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the area was last updated',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export const ParkingAreaSchema = SchemaFactory.createForClass(ParkingArea);
