import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { HealthModule } from './modules/health/health.module';
import { ParkingModule } from './modules/parking/parking.module';
import { DatabaseModule } from './config/database.module';
import { getMongoConfig } from './config/typeorm.config';
import { PaymentModule } from './modules/payment/payment.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => getMongoConfig(),
    }),
    ScheduleModule.forRoot(),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'your_super_secret_jwt_key_here',
      signOptions: { expiresIn: '24h' },
    }),
    AuthModule,
    UserModule,
    HealthModule,
    ParkingModule,
    DatabaseModule,
    PaymentModule,
  ],
})
export class AppModule {}
