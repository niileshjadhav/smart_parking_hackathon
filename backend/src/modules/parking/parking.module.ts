import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ParkingController } from './parking.controller';
import { ParkingService } from './parking.service';
import { ParkingCleanupService } from './parking-cleanup.service';
import { ParkingArea, ParkingAreaSchema } from './entities/parking-area.entity';
import { ParkingSpace, ParkingSpaceSchema } from './entities/parking-space.entity';
import { Booking, BookingSchema } from './entities/booking.entity';
import { User, UserSchema } from '../user/entities/user.entity';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ParkingArea.name, schema: ParkingAreaSchema },
      { name: ParkingSpace.name, schema: ParkingSpaceSchema },
      { name: Booking.name, schema: BookingSchema },
      { name: User.name, schema: UserSchema },
    ]),
    PaymentModule,
  ],
  controllers: [ParkingController],
  providers: [ParkingService, ParkingCleanupService],
  exports: [ParkingService, ParkingCleanupService],
})
export class ParkingModule {}
