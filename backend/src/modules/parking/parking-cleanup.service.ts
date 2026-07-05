import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Booking, BookingDocument } from './entities/booking.entity';
import { ParkingSpace, ParkingSpaceDocument } from './entities/parking-space.entity';
import { ParkingArea, ParkingAreaDocument } from './entities/parking-area.entity';

@Injectable()
export class ParkingCleanupService {
  private readonly logger = new Logger(ParkingCleanupService.name);

  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(ParkingSpace.name) private parkingSpaceModel: Model<ParkingSpaceDocument>,
    @InjectModel(ParkingArea.name) private parkingAreaModel: Model<ParkingAreaDocument>,
  ) {}

  /**
   * Runs every 5 minutes to check for expired reservations
   * Automatically cancels bookings where:
   * 1. Status is 'active' (reserved but parking not started)
   * 2. More than 30 minutes have passed since booking time
   * 3. More than 15 minutes have passed since scheduled start time
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async cleanupExpiredReservations() {
    try {
      const now = new Date();
      const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000); // 30 minutes ago
      const fifteenMinutesAfterStart = new Date(now.getTime() - 15 * 60 * 1000); // 15 minutes ago

      // Find bookings that should be expired
      const expiredBookings = await this.bookingModel.find({
        status: 'active',
        $or: [
          // Booking was made more than 30 minutes ago and parking hasn't started
          {
            createdAt: { $lt: thirtyMinutesAgo },
            actualStartTime: { $exists: false }
          },
          // Scheduled start time was more than 15 minutes ago and parking hasn't started
          {
            startTime: { $lt: fifteenMinutesAfterStart },
            actualStartTime: { $exists: false }
          }
        ]
      }).populate('areaId', 'name')
        .populate('spaceId', 'number')
        .exec();

      if (expiredBookings.length === 0) {
        this.logger.debug('No expired reservations found');
        return;
      }

      this.logger.warn(`Found ${expiredBookings.length} expired reservations to cleanup`);

      for (const booking of expiredBookings) {
        await this.cancelExpiredBooking(booking);
      }

      this.logger.log(`Successfully cleaned up ${expiredBookings.length} expired reservations`);

    } catch (error) {
      this.logger.error('Error during reservation cleanup:', error);
    }
  }

  /**
   * Runs every hour to check for long-overdue bookings
   * Cancels bookings that are way past their end time but still marked as active
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupOverdueBookings() {
    try {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      // Find bookings that ended more than 1 hour ago but are still active
      const overdueBookings = await this.bookingModel.find({
        status: { $in: ['active', 'parked'] },
        endTime: { $lt: oneHourAgo }
      }).exec();

      if (overdueBookings.length === 0) {
        this.logger.debug('No overdue bookings found');
        return;
      }

      this.logger.warn(`Found ${overdueBookings.length} overdue bookings to cleanup`);

      for (const booking of overdueBookings) {
        // If parking was started, mark as payment_pending
        // If parking was never started, cancel the booking
        const newStatus = booking.actualStartTime ? 'payment_pending' : 'cancelled';
        
        await this.bookingModel.findByIdAndUpdate(booking._id, {
          status: newStatus,
          ...(newStatus === 'payment_pending' && !booking.actualEndTime && {
            actualEndTime: booking.endTime // Use scheduled end time as actual end time
          })
        }).exec();

        // Release the space if cancelling
        if (newStatus === 'cancelled') {
          await this.releaseSpace(booking.spaceId.toString(), booking.areaId.toString());
        }

        this.logger.warn(`Marked overdue booking ${booking._id} as ${newStatus}`);
      }

      this.logger.log(`Successfully processed ${overdueBookings.length} overdue bookings`);

    } catch (error) {
      this.logger.error('Error during overdue booking cleanup:', error);
    }
  }

  /**
   * Cancel an expired booking and release its space
   */
  private async cancelExpiredBooking(booking: BookingDocument) {
    try {
      // Update booking status to cancelled
      await this.bookingModel.findByIdAndUpdate(booking._id, {
        status: 'cancelled',
        notes: (booking.notes || '') + ' [AUTO-CANCELLED: Reservation expired - parking not started within time limit]'
      }).exec();

      // Release the parking space
      await this.releaseSpace(booking.spaceId.toString(), booking.areaId.toString());

      this.logger.warn(
        `Auto-cancelled expired booking ${booking._id} - ` +
        `Vehicle: ${booking.vehicleNumber}, ` +
        `Area: ${(booking.areaId as any)?.name || 'Unknown'}, ` +
        `Space: ${(booking.spaceId as any)?.number || 'Unknown'}, ` +
        `Booked: ${booking.createdAt}, ` +
        `Start: ${booking.startTime}`
      );

    } catch (error) {
      this.logger.error(`Failed to cancel expired booking ${booking._id}:`, error);
    }
  }

  /**
   * Release a parking space and update area available count
   */
  private async releaseSpace(spaceId: string, areaId: string | Types.ObjectId): Promise<void> {
    try {
      // Mark space as available
      await this.parkingSpaceModel.findByIdAndUpdate(spaceId, {
        status: 'available'
      }).exec();

      // Update area available spaces count
      await this.updateAreaAvailableSpaces(areaId);

    } catch (error) {
      this.logger.error(`Failed to release space ${spaceId}:`, error);
    }
  }

  /**
   * Update available spaces count for an area
   */
  private async updateAreaAvailableSpaces(areaId: string | Types.ObjectId): Promise<void> {
    try {
      // Safely convert areaId to ObjectId
      const areaObjectId = typeof areaId === 'string' ? 
        (Types.ObjectId.isValid(areaId) ? new Types.ObjectId(areaId) : null) : 
        areaId;
      
      if (!areaObjectId) {
        this.logger.error(`Invalid areaId provided to updateAreaAvailableSpaces: ${areaId}`);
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

    } catch (error) {
      this.logger.error(`Failed to update available spaces for area ${areaId}:`, error);
    }
  }

  /**
   * Manual method to trigger cleanup (for testing or admin use)
   */
  async manualCleanup(): Promise<{ expiredReservations: number; overdueBookings: number }> {
    this.logger.log('Manual cleanup triggered');
    
    const initialExpiredCount = await this.bookingModel.countDocuments({
      status: 'active',
      actualStartTime: { $exists: false },
      $or: [
        { createdAt: { $lt: new Date(Date.now() - 30 * 60 * 1000) } },
        { startTime: { $lt: new Date(Date.now() - 15 * 60 * 1000) } }
      ]
    }).exec();

    const initialOverdueCount = await this.bookingModel.countDocuments({
      status: { $in: ['active', 'parked'] },
      endTime: { $lt: new Date(Date.now() - 60 * 60 * 1000) }
    }).exec();

    await this.cleanupExpiredReservations();
    await this.cleanupOverdueBookings();

    return {
      expiredReservations: initialExpiredCount,
      overdueBookings: initialOverdueCount
    };
  }

  /**
   * Get statistics about potentially problematic bookings
   */
  async getCleanupStats() {
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const stats = {
      activeReservations: await this.bookingModel.countDocuments({
        status: 'active',
        actualStartTime: { $exists: false }
      }).exec(),
      expiredReservations: await this.bookingModel.countDocuments({
        status: 'active',
        actualStartTime: { $exists: false },
        $or: [
          { createdAt: { $lt: thirtyMinutesAgo } },
          { startTime: { $lt: new Date(now.getTime() - 15 * 60 * 1000) } }
        ]
      }).exec(),
      overdueBookings: await this.bookingModel.countDocuments({
        status: { $in: ['active', 'parked'] },
        endTime: { $lt: oneHourAgo }
      }).exec(),
      totalActiveBookings: await this.bookingModel.countDocuments({
        status: { $in: ['active', 'parked'] }
      }).exec()
    };

    return stats;
  }
}
