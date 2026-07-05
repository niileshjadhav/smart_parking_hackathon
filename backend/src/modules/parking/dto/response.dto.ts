import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ParkingAreaResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the parking area',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  _id: string;

  @ApiProperty({
    description: 'Name of the parking area',
    example: 'Central Mall Parking'
  })
  name: string;

  @ApiProperty({
    description: 'Location description',
    example: 'FC Road, Pune'
  })
  location: string;

  @ApiPropertyOptional({
    description: 'Detailed description',
    example: 'Multi-level parking facility with security'
  })
  description?: string;

  @ApiProperty({
    description: 'Total parking spaces',
    example: 100
  })
  totalSpaces: number;

  @ApiProperty({
    description: 'Available parking spaces',
    example: 85
  })
  availableSpaces: number;

  @ApiProperty({
    description: 'GPS coordinates',
    example: { lat: 18.5204, lng: 73.8567 }
  })
  coordinates: {
    lat: number;
    lng: number;
  };

  @ApiProperty({
    description: 'Pricing per hour by vehicle type',
    example: { '2W': 10, '4W': 20 }
  })
  pricePerHour: {
    '2W': number;
    '4W': number;
  };

  @ApiPropertyOptional({
    description: 'Available amenities',
    example: ['CCTV', 'Security Guard', 'Lighting'],
    type: [String]
  })
  amenities?: string[];

  @ApiProperty({
    description: 'Whether the area is active',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export class NearbyAreaResponseDto extends ParkingAreaResponseDto {
  @ApiProperty({
    description: 'Distance from user location in kilometers',
    example: 2.5
  })
  distance: number;
}

export class ParkingSpaceResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the parking space',
    example: '64f1a2b3c4d5e6f7g8h9i0j2'
  })
  _id: string;

  @ApiProperty({
    description: 'Space number/identifier',
    example: '4W-001'
  })
  number: string;

  @ApiProperty({
    description: 'Vehicle type allowed',
    enum: ['2W', '4W'],
    example: '4W'
  })
  vehicleType: string;

  @ApiProperty({
    description: 'Current status',
    enum: ['available', 'occupied', 'reserved', 'maintenance'],
    example: 'available'
  })
  status: string;

  @ApiProperty({
    description: 'Parking area reference',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  areaId: string;

  @ApiPropertyOptional({
    description: 'Section within area',
    example: 'A'
  })
  section?: string;

  @ApiPropertyOptional({
    description: 'Floor number',
    example: 1
  })
  floor?: number;

  @ApiProperty({
    description: 'Price per hour',
    example: 20
  })
  pricePerHour: number;

  @ApiProperty({
    description: 'Whether space is active',
    example: true
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export class BookingResponseDto {
  @ApiProperty({
    description: 'Unique identifier for the booking',
    example: '64f1a2b3c4d5e6f7g8h9i0j3'
  })
  _id: string;

  @ApiProperty({
    description: 'User who made the booking',
    example: '64f1a2b3c4d5e6f7g8h9i0j0'
  })
  userId: string;

  @ApiProperty({
    description: 'Parking area details',
    example: { _id: '64f1a2b3c4d5e6f7g8h9i0j1', name: 'Central Mall Parking', location: 'FC Road, Pune' }
  })
  areaId: any;

  @ApiProperty({
    description: 'Parking space details',
    example: { _id: '64f1a2b3c4d5e6f7g8h9i0j2', number: '4W-001', vehicleType: '4W' }
  })
  spaceId: any;

  @ApiProperty({
    description: 'Vehicle registration number',
    example: 'MH12AB1234'
  })
  vehicleNumber: string;

  @ApiProperty({
    description: 'Vehicle type',
    enum: ['2W', '4W'],
    example: '4W'
  })
  vehicleType: string;

  @ApiProperty({
    description: 'Booking start time',
    example: '2023-09-01T10:00:00.000Z'
  })
  startTime: Date;

  @ApiProperty({
    description: 'Booking end time',
    example: '2023-09-01T12:00:00.000Z'
  })
  endTime: Date;

  @ApiProperty({
    description: 'Total cost in rupees',
    example: 40
  })
  totalCost: number;

  @ApiProperty({
    description: 'Booking status',
    enum: ['active', 'completed', 'cancelled'],
    example: 'active'
  })
  status: string;

  @ApiProperty({
    description: 'Payment status',
    enum: ['pending', 'paid', 'failed'],
    example: 'paid'
  })
  paymentStatus: string;

  @ApiProperty({
    description: 'Payment method',
    enum: ['card', 'cash', 'upi', 'wallet'],
    example: 'upi'
  })
  paymentMethod: string;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Parking near entrance required'
  })
  notes?: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}

export class BillingHistoryResponseDto {
  @ApiProperty({
    description: 'Billing record identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j3'
  })
  billingId: string;

  @ApiProperty({
    description: 'Transaction identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j3'
  })
  transactionId: string;

  @ApiProperty({
    description: 'Associated booking identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j3'
  })
  bookingId: string;

  @ApiProperty({
    description: 'Parking area name',
    example: 'Central Mall Parking'
  })
  areaName: string;

  @ApiProperty({
    description: 'Parking area location',
    example: 'FC Road, Pune'
  })
  areaLocation: string;

  @ApiProperty({
    description: 'Parking space number',
    example: '4W-001'
  })
  spaceNumber: string;

  @ApiProperty({
    description: 'Vehicle registration number',
    example: 'MH12AB1234'
  })
  vehicleNumber: string;

  @ApiProperty({
    description: 'Vehicle type',
    enum: ['2W', '4W'],
    example: '4W'
  })
  vehicleType: string;

  @ApiProperty({
    description: 'Parking start time',
    example: '2023-09-01T10:00:00.000Z'
  })
  startTime: Date;

  @ApiProperty({
    description: 'Parking end time',
    example: '2023-09-01T12:00:00.000Z'
  })
  endTime: Date;

  @ApiProperty({
    description: 'Duration in hours',
    example: 2
  })
  duration: number;

  @ApiProperty({
    description: 'Total amount paid',
    example: 40
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Payment method used',
    enum: ['card', 'cash', 'upi', 'wallet'],
    example: 'upi'
  })
  paymentMethod: string;

  @ApiProperty({
    description: 'Payment status',
    enum: ['pending', 'paid', 'failed'],
    example: 'paid'
  })
  paymentStatus: string;

  @ApiProperty({
    description: 'Transaction date',
    example: '2023-09-01T10:00:00.000Z'
  })
  transactionDate: Date;

  @ApiProperty({
    description: 'Booking status',
    enum: ['active', 'completed', 'cancelled'],
    example: 'completed'
  })
  status: string;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Parking near entrance'
  })
  notes?: string;
}

export class BillingStatsResponseDto {
  @ApiProperty({
    description: 'Total revenue in rupees',
    example: 5000
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Total number of transactions',
    example: 50
  })
  totalTransactions: number;

  @ApiProperty({
    description: 'Average transaction amount',
    example: 100
  })
  averageTransactionAmount: number;

  @ApiProperty({
    description: 'Payment method breakdown',
    example: { card: 30, upi: 15, cash: 5 }
  })
  paymentMethodBreakdown: { [key: string]: number };

  @ApiProperty({
    description: 'Monthly revenue trends',
    type: [Object],
    example: [
      { month: 'Sep 2023', revenue: 1000 },
      { month: 'Oct 2023', revenue: 1200 }
    ]
  })
  monthlyRevenue: Array<{ month: string; revenue: number }>;

  @ApiProperty({
    description: 'Revenue by vehicle type',
    example: { '2W': 1500, '4W': 3500 }
  })
  vehicleTypeRevenue: { [key: string]: number };
}

export class ParkingStatsResponseDto {
  @ApiProperty({
    description: 'Total number of parking spaces',
    example: 500
  })
  totalSpaces: number;

  @ApiProperty({
    description: 'Currently available spaces',
    example: 350
  })
  totalAvailable: number;

  @ApiProperty({
    description: 'Currently occupied spaces',
    example: 150
  })
  totalOccupied: number;

  @ApiProperty({
    description: 'Total revenue generated',
    example: 25000
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Total number of bookings',
    example: 500
  })
  totalBookings: number;

  @ApiProperty({
    description: 'Currently active bookings',
    example: 45
  })
  activeBookings: number;

  @ApiProperty({
    description: 'Completed bookings',
    example: 400
  })
  completedBookings: number;

  @ApiProperty({
    description: 'Cancelled bookings',
    example: 55
  })
  cancelledBookings: number;

  @ApiProperty({
    description: 'Current occupancy rate percentage',
    example: 30.5
  })
  occupancyRate: number;
}

export class ErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 400
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message',
    example: 'Validation failed'
  })
  message: string;

  @ApiPropertyOptional({
    description: 'Detailed error information',
    example: ['vehicleNumber should not be empty']
  })
  error?: string[];
}
