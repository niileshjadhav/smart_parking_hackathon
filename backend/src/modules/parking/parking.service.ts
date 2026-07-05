import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ParkingArea, ParkingAreaDocument } from './entities/parking-area.entity';
import { ParkingSpace, ParkingSpaceDocument } from './entities/parking-space.entity';
import { Booking, BookingDocument } from './entities/booking.entity';
import { User, UserDocument } from '../user/entities/user.entity';
import { CreateParkingAreaDto, UpdateParkingAreaDto } from './dto/parking-area.dto';
import { CreateBookingDto, UpdateBookingDto, StartParkingDto, EndParkingDto } from './dto/booking.dto';
import { PaymentService } from '../payment/payment.service';

@Injectable()
export class ParkingService {
  constructor(
    @InjectModel(ParkingArea.name) private parkingAreaModel: Model<ParkingAreaDocument>,
    @InjectModel(ParkingSpace.name) private parkingSpaceModel: Model<ParkingSpaceDocument>,
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly paymentService: PaymentService // Inject PaymentService
  ) {}

  // Parking Areas
  async createArea(createAreaDto: CreateParkingAreaDto): Promise<ParkingArea> {
    // Validate that sum of 2W and 4W spaces equals totalSpaces
    if ((createAreaDto.twoWheelerSpaces + createAreaDto.fourWheelerSpaces) !== createAreaDto.totalSpaces) {
      throw new BadRequestException('Sum of two-wheeler and four-wheeler spaces must equal total spaces');
    }
    const area = new this.parkingAreaModel({
      ...createAreaDto,
      availableSpaces: createAreaDto.availableSpaces || createAreaDto.totalSpaces,
    });
    return area.save();
  }

  async findAllAreas(): Promise<ParkingArea[]> {
    return this.parkingAreaModel.find({ isActive: true }).exec();
  }

  async findAreasNearby(latitude: number, longitude: number, radiusKm: number = 5): Promise<any[]> {
    const areas = await this.parkingAreaModel.find({ isActive: true }).exec();
    const areasWithDistance = areas.map(area => {
      const distance = this.calculateDistance(
        latitude, 
        longitude, 
        area.coordinates.lat, 
        area.coordinates.lng
      );
      
      return {
        ...area.toObject(),
        distance
      };
    }).filter(area => area.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);

    return areasWithDistance;
  }

  // Calculate distance between two coordinates using Haversine formula
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in kilometers
    return d;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  async findAreaById(id: string): Promise<ParkingArea> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid area ID');
    }
    
    const area = await this.parkingAreaModel.findById(id).exec();
    if (!area) {
      throw new NotFoundException('Parking area not found');
    }
    return area;
  }

  async updateArea(id: string, updateAreaDto: UpdateParkingAreaDto): Promise<ParkingArea> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid area ID');
    }

    const area = await this.parkingAreaModel.findByIdAndUpdate(
      id,
      updateAreaDto,
      { new: true }
    ).exec();
    
    if (!area) {
      throw new NotFoundException('Parking area not found');
    }
    return area;
  }

  async deleteArea(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid area ID');
    }

    const result = await this.parkingAreaModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).exec();
    
    if (!result) {
      throw new NotFoundException('Parking area not found');
    }
  }

  // Parking Spaces
  async createSpace(areaId: string, spaceData: any): Promise<ParkingSpace> {
    const area = await this.findAreaById(areaId);
    const space = new this.parkingSpaceModel({
      ...spaceData,
      areaId: new Types.ObjectId(areaId),
    });
    return space.save();
  }

  async findSpacesByArea(areaId: string): Promise<ParkingSpace[]> {
    return this.parkingSpaceModel.find({ areaId: new Types.ObjectId(areaId), isActive: true }).exec();
  }

  async findAvailableSpaces(areaId?: string, vehicleType?: string): Promise<ParkingSpace[]> {
    const filter: any = { status: 'available', isActive: true };
    if (areaId) {
      // Convert areaId to ObjectId if it's a valid ObjectId string
      if (Types.ObjectId.isValid(areaId)) {
        filter.areaId = new Types.ObjectId(areaId);
      } else {
        filter.areaId = areaId; // Keep as string if not a valid ObjectId
      }
    }
    if (vehicleType) filter.vehicleType = vehicleType;
    
    const spaces = await this.parkingSpaceModel.find(filter).exec();
    
    return spaces;
  }

  // Bookings
  async createBooking(userId: string, createBookingDto: CreateBookingDto): Promise<Booking> {
    // Check for duplicate vehicle booking in the same slot/time
  const startTime = createBookingDto.startTime ? new Date(createBookingDto.startTime) : new Date();
  const duration = createBookingDto.duration || 1; // Default 1 hour
  const endTime = createBookingDto.endTime ? new Date(createBookingDto.endTime) : new Date(startTime.getTime() + duration * 60 * 60 * 1000);

    // Check if the same vehicle number has an active booking that overlaps with the requested time
    const existingVehicleBooking = await this.bookingModel.findOne({
      vehicleNumber: createBookingDto.vehicleNumber,
      status: 'active',
      $or: [
        // New booking starts during existing booking
        {
          startTime: { $lte: startTime },
          endTime: { $gt: startTime }
        },
        // New booking ends during existing booking
        {
          startTime: { $lt: endTime },
          endTime: { $gte: endTime }
        },
        // New booking completely overlaps existing booking
        {
          startTime: { $gte: startTime },
          endTime: { $lte: endTime }
        }
      ]
    }).exec();

    if (existingVehicleBooking) {
      throw new BadRequestException(
        `Vehicle ${createBookingDto.vehicleNumber} already has an active booking from ${new Date(existingVehicleBooking.startTime).toLocaleString()} to ${new Date(existingVehicleBooking.endTime).toLocaleString()}. Please complete or cancel the existing booking first.`
      );
    }

    let spaceId = createBookingDto.spaceId;
    
    // If no specific space is provided, find an available space in the area
    if (!spaceId) {
      const availableSpace = await this.parkingSpaceModel.findOne({
        areaId: new Types.ObjectId(createBookingDto.areaId),
        status: 'available',
        vehicleType: createBookingDto.vehicleType
      }).exec();
      
      if (!availableSpace) {
        throw new BadRequestException('No available parking spaces in this area for the selected vehicle type');
      }
      
      spaceId = availableSpace._id.toString();
    } else {
      // Check if the specific space is available
      const space = await this.parkingSpaceModel.findById(spaceId).exec();
      if (!space || space.status !== 'available') {
        throw new BadRequestException('Parking space is not available');
      }
      
      // Additional check: ensure the specific space doesn't have overlapping bookings
      const spaceConflictBooking = await this.bookingModel.findOne({
        spaceId: new Types.ObjectId(spaceId),
        status: 'active',
        $or: [
          {
            startTime: { $lte: startTime },
            endTime: { $gt: startTime }
          },
          {
            startTime: { $lt: endTime },
            endTime: { $gte: endTime }
          },
          {
            startTime: { $gte: startTime },
            endTime: { $lte: endTime }
          }
        ]
      }).exec();

      if (spaceConflictBooking) {
        throw new BadRequestException(`Parking space is already booked for the requested time slot. Please choose a different time or space.`);
      }
    }

    // Get area details for pricing
    const area = await this.parkingAreaModel.findById(createBookingDto.areaId).exec();
    if (!area) {
      throw new BadRequestException('Parking area not found');
    }
    // Calculate total cost
    const pricePerHour = area.pricePerHour[createBookingDto.vehicleType];
    const totalCost = createBookingDto.totalCost || (pricePerHour * duration);

    /* STRIPE PAYMENT VERIFICATION - COMMENTED OUT FOR NOW
    // Require Stripe payment intent and confirmation
    if (!createBookingDto.paymentIntentId) {
      throw new BadRequestException('Payment intent ID is required. Please complete payment before booking.');
    }
    // Verify payment status with Stripe
    const paymentIntent = await this.paymentService.retrievePaymentIntent(createBookingDto.paymentIntentId);
    if (!paymentIntent || paymentIntent.status !== 'succeeded') {
      throw new BadRequestException('Payment not completed. Please complete payment before booking.');
    }
    */

    // Create booking (no payment required upfront)
    const booking = new this.bookingModel({
      userId: new Types.ObjectId(userId),
      areaId: new Types.ObjectId(createBookingDto.areaId),
      spaceId: new Types.ObjectId(spaceId),
      vehicleNumber: createBookingDto.vehicleNumber,
      vehicleType: createBookingDto.vehicleType,
      startTime,
      endTime,
      totalCost: 0, // Will be calculated based on actual parking duration
      paymentStatus: 'pending', // Payment happens after parking
      paymentMethod: createBookingDto.paymentMethod || 'card',
      notes: createBookingDto.notes,
      status: 'active' // Slot is reserved but user hasn't started parking yet
    });

    // Update space status to reserved (not occupied until user starts parking)
    await this.parkingSpaceModel.findByIdAndUpdate(
      spaceId,
      { status: 'reserved' }
    ).exec();

    // Update area available spaces
    await this.updateAreaAvailableSpaces(createBookingDto.areaId);

    return booking.save();
  }

  async findAllBookings(page?: number, limit?: number): Promise<any> {
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      this.bookingModel
        .find()
        .populate('userId', 'username email')
        .populate('areaId', 'name location')
        .populate('spaceId', 'number vehicleType')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .exec(),
      this.bookingModel.countDocuments().exec()
    ]);

    return {
      bookings,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalRecords: total,
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1
      }
    };
  }

  async findUserBookings(userId: string): Promise<Booking[]> {
    const bookings = await this.bookingModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('areaId', 'name location')
      .populate('spaceId', 'number vehicleType')
      .sort({ createdAt: -1 })
      .exec();
    return bookings;
  }

  async findBookingById(id: string): Promise<Booking> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid booking ID');
    }

    const booking = await this.bookingModel
      .findById(id)
      .populate('userId', 'username email')
      .populate('areaId', 'name location')
      .populate('spaceId', 'number vehicleType')
      .exec();
    
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async updateBooking(id: string, updateBookingDto: UpdateBookingDto): Promise<Booking> {
    const booking = await this.findBookingById(id);
    
    // If cancelling or completing, update space status
    if (updateBookingDto.status === 'cancelled' || updateBookingDto.status === 'completed') {
      // Handle both populated and non-populated spaceId
      const spaceId = booking.spaceId?._id || booking.spaceId;
      await this.parkingSpaceModel.findByIdAndUpdate(
        spaceId,
        { status: 'available' }
      ).exec();
      
      // Handle both populated and non-populated areaId
      const areaId = booking.areaId?._id || booking.areaId;
      await this.updateAreaAvailableSpaces(areaId);
    }

    return this.bookingModel.findByIdAndUpdate(
      id,
      updateBookingDto,
      { new: true }
    ).exec();
  }

  async cancelBooking(id: string): Promise<Booking> {
    return this.updateBooking(id, { status: 'cancelled' });
  }

  async completeBooking(id: string): Promise<Booking> {
    return this.updateBooking(id, { status: 'completed' });
  }

  // New methods for pay-after-parking flow
  async startParking(bookingId: string, startParkingDto: StartParkingDto = {}): Promise<Booking> {
    const booking = await this.findBookingById(bookingId);
    
    if (booking.status !== 'active') {
      throw new BadRequestException('Booking must be in active status to start parking');
    }

    const actualStartTime = startParkingDto.actualStartTime ? 
      new Date(startParkingDto.actualStartTime) : new Date();

    // Update booking status and actual start time
    const updatedBooking = await this.bookingModel.findByIdAndUpdate(
      bookingId,
      {
        status: 'parked',
        actualStartTime
      },
      { new: true }
    ).populate('userId', 'username email')
     .populate('areaId', 'name location')
     .populate('spaceId', 'number vehicleType')
     .exec();

    // Update space status to occupied - handle both populated and non-populated spaceId
    const spaceId = booking.spaceId?._id || booking.spaceId;
    await this.parkingSpaceModel.findByIdAndUpdate(
      spaceId,
      { status: 'occupied' }
    ).exec();

    return updatedBooking;
  }

  async endParking(bookingId: string, endParkingDto: EndParkingDto = {}): Promise<Booking> {
    const booking = await this.findBookingById(bookingId);
    
    if (booking.status !== 'parked') {
      throw new BadRequestException('Booking must be in parked status to end parking');
    }

    if (!booking.actualStartTime) {
      throw new BadRequestException('Booking must have an actual start time to end parking');
    }

    const actualEndTime = endParkingDto.actualEndTime ? 
      new Date(endParkingDto.actualEndTime) : new Date();

    // Calculate final cost based on actual parking duration
    const finalCost = await this.calculateFinalCost(booking, actualEndTime);

    // Update booking with end time and final cost
    const updatedBooking = await this.bookingModel.findByIdAndUpdate(
      bookingId,
      {
        status: 'payment_pending',
        actualEndTime,
        finalCost,
        paymentMethod: endParkingDto.paymentMethod || booking.paymentMethod
      },
      { new: true }
    ).populate('userId', 'username email')
     .populate('areaId', 'name location')
     .populate('spaceId', 'number vehicleType')
     .exec();

    // Update space status to available - handle both populated and non-populated spaceId
    const spaceId = booking.spaceId?._id || booking.spaceId;
    await this.parkingSpaceModel.findByIdAndUpdate(
      spaceId,
      { status: 'available' }
    ).exec();

    // Update area available spaces - handle both populated and non-populated areaId
    const areaId = booking.areaId?._id || booking.areaId;
    await this.updateAreaAvailableSpaces(areaId);

    return updatedBooking;
  }

  async completePayment(bookingId: string, paymentMethod?: string): Promise<Booking> {
    const booking = await this.findBookingById(bookingId);
    
    if (booking.status !== 'payment_pending') {
      throw new BadRequestException('Booking must be in payment_pending status to complete payment');
    }

    // Update booking status and payment information
    const updatedBooking = await this.bookingModel.findByIdAndUpdate(
      bookingId,
      {
        status: 'completed',
        paymentStatus: 'paid',
        totalCost: booking.finalCost || booking.totalCost,
        paymentMethod: paymentMethod || booking.paymentMethod
      },
      { new: true }
    ).populate('userId', 'username email')
     .populate('areaId', 'name location')
     .populate('spaceId', 'number vehicleType')
     .exec();

    return updatedBooking;
  }

  private async calculateFinalCost(booking: any, endTime: Date): Promise<number> {
    // Get area pricing information
    const area = await this.parkingAreaModel.findById(booking.areaId).exec();
    if (!area) {
      throw new BadRequestException('Parking area not found');
    }

    const pricePerHour = area.pricePerHour[booking.vehicleType];
    const startTime = booking.actualStartTime;
    
    // Calculate actual parking duration in hours
    const durationMs = endTime.getTime() - startTime.getTime();
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60)); // Round up to nearest hour
    
    // Minimum 1 hour charge
    const finalDuration = Math.max(durationHours, 1);
    
    return pricePerHour * finalDuration;
  }

  // Statistics
  async getStats(): Promise<any> {
    const [areas, bookings, users] = await Promise.all([
      this.parkingAreaModel.find({ isActive: true }).exec(),
      this.bookingModel.find().exec(),
      this.userModel.find().exec()
    ]);

    const totalSpaces = areas.reduce((sum, area) => sum + area.totalSpaces, 0);
    const totalAvailable = areas.reduce((sum, area) => sum + area.availableSpaces, 0);
    const totalOccupied = totalSpaces - totalAvailable;

    const activeBookings = bookings.filter(b => b.status === 'active').length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;

    const totalRevenue = bookings
      .filter(b => (b.status === 'completed' || b.status === 'active') && b.paymentStatus === 'paid')
      .reduce((sum, b) => sum + b.totalCost, 0);

    return {
      totalSpaces,
      totalAvailable,
      totalOccupied,
      totalRevenue,
      totalBookings: bookings.length,
      totalUsers: users.length,
      activeBookings,
      completedBookings,
      cancelledBookings,
      occupancyRate: totalSpaces > 0 ? (totalOccupied / totalSpaces) * 100 : 0
    };
  }

  // Analytics
  async getAnalytics(): Promise<any> {
    const [areas, bookings] = await Promise.all([
      this.parkingAreaModel.find({ isActive: true }).exec(),
      this.bookingModel.find().populate('areaId', 'name').exec()
    ]);

    // Revenue by area
    const revenueByArea = areas.map(area => {
      const areaBookings = bookings.filter(b => 
        b.areaId && b.areaId.toString() === area._id.toString()
      );
      const revenue = areaBookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + b.totalCost, 0);
      
      return {
        areaName: area.name,
        revenue,
        bookings: areaBookings.length
      };
    });

    // Monthly trends (last 6 months)
    const monthlyData = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      const monthBookings = bookings.filter(b => {
        const bookingDate = new Date(b.startTime);
        return bookingDate >= month && bookingDate < nextMonth;
      });
      
      monthlyData.push({
        month: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        bookings: monthBookings.length,
        revenue: monthBookings
          .filter(b => b.status === 'completed')
          .reduce((sum, b) => sum + b.totalCost, 0)
      });
    }

    // Vehicle type distribution
    const vehicleTypeDistribution = {
      '2W': bookings.filter(b => b.vehicleType === '2W').length,
      '4W': bookings.filter(b => b.vehicleType === '4W').length
    };

    return {
      revenueByArea,
      monthlyTrends: monthlyData,
      vehicleTypeDistribution
    };
  }

  // Billing History Methods
  async getUserBillingHistory(userId: string): Promise<any> {
    const billingHistory = await this.bookingModel
      .find({ 
        userId: new Types.ObjectId(userId),
        paymentStatus: 'paid' // Only include paid bookings for billing
      })
      .populate('areaId', 'name location')
      .populate('spaceId', 'number vehicleType')
      .sort({ createdAt: -1 })
      .exec();


    const formattedHistory = billingHistory.map(booking => {
      const areaData = booking.areaId as any;
      const spaceData = booking.spaceId as any;
      
      return {
        billingId: booking._id,
        transactionId: booking._id,
        bookingId: booking._id,
        areaName: areaData?.name || 'Unknown Area',
        areaLocation: areaData?.location || 'Unknown Location',
        spaceNumber: spaceData?.number || 'Unknown Space',
        vehicleNumber: booking.vehicleNumber,
        vehicleType: booking.vehicleType,
        startTime: booking.startTime,
        endTime: booking.endTime,
        duration: Math.abs(booking.endTime.getTime() - booking.startTime.getTime()) / (1000 * 60 * 60), // hours
        amount: booking.totalCost,
        totalAmount: booking.totalCost,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        transactionDate: (booking as any).createdAt,
        paidAt: (booking as any).createdAt,
        createdAt: (booking as any).createdAt,
        status: booking.status,
        notes: booking.notes
      };
    });

    const stats = {
      totalAmount: formattedHistory.reduce((sum, item) => sum + item.amount, 0),
      totalTransactions: formattedHistory.length,
      averageAmount: formattedHistory.length > 0 ? 
        formattedHistory.reduce((sum, item) => sum + item.amount, 0) / formattedHistory.length : 0
    };


    return {
      billingHistory: formattedHistory,
      stats
    };
  }

  async getAllBillingHistory(page?: number, limit?: number): Promise<any> {
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const skip = (pageNum - 1) * limitNum;

    const [billingHistory, total] = await Promise.all([
      this.bookingModel
        .find({ paymentStatus: 'paid' })
        .populate('userId', 'username email')
        .populate('areaId', 'name location')
        .populate('spaceId', 'number vehicleType')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .exec(),
      this.bookingModel.countDocuments({ paymentStatus: 'paid' }).exec()
    ]);

    const formattedHistory = billingHistory.map(booking => {
      const userData = booking.userId as any;
      const areaData = booking.areaId as any;
      const spaceData = booking.spaceId as any;
      
      return {
        billingId: booking._id,
        transactionId: booking._id,
        bookingId: booking._id,
        userId: userData?._id,
        username: userData?.username || 'Unknown User',
        userName: userData?.username || 'Unknown User', // Add this for frontend compatibility
        userEmail: userData?.email || 'Unknown Email',
        areaName: areaData?.name || 'Unknown Area',
        areaLocation: areaData?.location || 'Unknown Location',
        spaceNumber: spaceData?.number || 'Unknown Space',
        vehicleNumber: booking.vehicleNumber,
        vehicleType: booking.vehicleType,
        startTime: booking.startTime,
        endTime: booking.endTime,
        duration: Math.abs(booking.endTime.getTime() - booking.startTime.getTime()) / (1000 * 60 * 60), // hours
        amount: booking.totalCost,
        totalAmount: booking.totalCost,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        transactionDate: (booking as any).createdAt,
        paidAt: (booking as any).createdAt,
        createdAt: (booking as any).createdAt,
        status: booking.status,
        notes: booking.notes
      };
    });

    return {
      billingHistory: formattedHistory,
      totalRecords: total,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalRecords: total,
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1
      }
    };
  }

  async getBillingStats(userId?: string): Promise<any> {
    const filter: any = { paymentStatus: 'paid' };
    if (userId) filter.userId = new Types.ObjectId(userId);

    const billingData = await this.bookingModel.find(filter).exec();

    const totalRevenue = billingData.reduce((sum, booking) => sum + booking.totalCost, 0);
    const totalTransactions = billingData.length;

    // Payment method breakdown
    const paymentMethodBreakdown = billingData.reduce((acc, booking) => {
      const method = booking.paymentMethod || 'card'; // Default to 'card' if not specified
      if (!acc[method]) {
        acc[method] = {
          count: 0,
          totalAmount: 0
        };
      }
      acc[method].count += 1;
      acc[method].totalAmount += booking.totalCost;
      return acc;
    }, {});

    // Monthly revenue
    const monthlyRevenue = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      const monthRevenue = billingData
        .filter(b => {
          const createdAt = b.get ? b.get('createdAt') : (b as any).createdAt;
          const transactionDate = new Date(createdAt);
          return transactionDate >= month && transactionDate < nextMonth;
        })
        .reduce((sum, b) => sum + b.totalCost, 0);
      
      monthlyRevenue.push({
        month: month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        revenue: monthRevenue
      });
    }

    // Vehicle type revenue
    const vehicleTypeRevenue = {
      '2W': billingData.filter(b => b.vehicleType === '2W').reduce((sum, b) => sum + b.totalCost, 0),
      '4W': billingData.filter(b => b.vehicleType === '4W').reduce((sum, b) => sum + b.totalCost, 0)
    };

    return {
      totalRevenue,
      totalTransactions,
      averageTransactionAmount: totalTransactions > 0 ? totalRevenue / totalTransactions : 0,
      paymentMethodBreakdown,
      monthlyRevenue,
      vehicleTypeRevenue
    };
  }

  // Helper method to update area available spaces
  private async updateAreaAvailableSpaces(areaId: string | Types.ObjectId): Promise<void> {
    // Safely convert areaId to ObjectId
    const areaObjectId = typeof areaId === 'string' ? 
      (Types.ObjectId.isValid(areaId) ? new Types.ObjectId(areaId) : null) : 
      areaId;
    
    if (!areaObjectId) {
      console.error('Invalid areaId provided to updateAreaAvailableSpaces:', areaId);
      return;
    }

    const availableSpaces = await this.parkingSpaceModel.countDocuments({
      areaId: areaObjectId,
      status: 'available',
      isActive: true
    }).exec();

    await this.parkingAreaModel.findByIdAndUpdate(
      areaObjectId,
      { availableSpaces }
    ).exec();
  }

  async findAllSpacesDebug() {
    const spaces = await this.parkingSpaceModel.find().populate('areaId').exec();
    
    // Group by area and vehicle type
    const spacesByArea = {};
    spaces.forEach(space => {
      let areaName = 'Unknown Area';
      let areaId = 'Unknown ID';
      if (space.areaId && typeof space.areaId === 'object' && 'name' in space.areaId) {
        areaName = (space.areaId as any).name || 'Unknown Area';
        areaId = (space.areaId as any)._id?.toString() || 'Unknown ID';
      } else if (space.areaId) {
        areaId = space.areaId.toString();
      }
      
      if (!spacesByArea[areaId]) {
        spacesByArea[areaId] = {
          areaName,
          total: 0,
          available: 0,
          twoWheeler: { total: 0, available: 0 },
          fourWheeler: { total: 0, available: 0 }
        };
      }
      
      spacesByArea[areaId].total++;
      if (space.status === 'available') {
        spacesByArea[areaId].available++;
      }
      
      if (space.vehicleType === '2W') {
        spacesByArea[areaId].twoWheeler.total++;
        if (space.status === 'available') {
          spacesByArea[areaId].twoWheeler.available++;
        }
      } else if (space.vehicleType === '4W') {
        spacesByArea[areaId].fourWheeler.total++;
        if (space.status === 'available') {
          spacesByArea[areaId].fourWheeler.available++;
        }
      }
    });
    
    return {
      totalSpacesCount: spaces.length,
      spacesByArea
    };
  }
}
