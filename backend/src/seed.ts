import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SeedService } from './config/seed.service';
import * as dotenv from 'dotenv';

dotenv.config();

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    const app = await NestFactory.createApplicationContext(AppModule);
    const seedService = app.get(SeedService);
    
    // Only seed admin user
    await seedService.seedAdminUser();
    
    const stats = await seedService.getUserStats();
    if (stats) {
      console.log('📊 Database Statistics:');
      console.log(`   Users: ${stats.users.total}`);
    }
    
    await app.close();
    console.log('✅ Admin user seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
