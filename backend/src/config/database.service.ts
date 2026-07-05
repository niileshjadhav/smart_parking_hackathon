import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedService } from './seed.service';
import { User, UserSchema } from '../modules/user/entities/user.entity';
import { ParkingArea, ParkingAreaSchema } from '../modules/parking/entities/parking-area.entity';
import { ParkingSpace, ParkingSpaceSchema } from '../modules/parking/entities/parking-space.entity';
import { Booking, BookingSchema } from '../modules/parking/entities/booking.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: ParkingArea.name, schema: ParkingAreaSchema },
      { name: ParkingSpace.name, schema: ParkingSpaceSchema },
      { name: Booking.name, schema: BookingSchema },
    ]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class DatabaseModule {}