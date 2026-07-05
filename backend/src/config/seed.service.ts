import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../modules/user/entities/user.entity';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async seedAll(): Promise<void> {
    console.log('🌱 Starting database seeding...');
    
    await this.seedAdminUser();
    
    console.log('✅ Database seeding completed!');
  }

  async seedAdminUser(): Promise<void> {
    console.log('Seeding admin user...');

    // Check if admin already exists
    const existingAdmin = await this.userModel.findOne({ role: 'admin' }).exec();
    if (existingAdmin) {
      console.log('Admin user already exists, skipping...');
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin@123', 10);

    const adminUser = new this.userModel({
      username: 'admin',
      email: 'admin@mailinator.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
  }

  async getUserStats() {
    try {
      const totalUsers = await this.userModel.countDocuments();
      const usersByRole = await this.userModel.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);

      return {
        users: {
          total: totalUsers,
          byRole: usersByRole.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
        }
      };
    } catch (error) {
      console.error('❌ Failed to get stats:', error);
      return null;
    }
  }

  async clearAllData(): Promise<void> {
    console.log('🗑️ Clearing all data...');
    
    // Clear all collections except keep admin
    await this.userModel.deleteMany({ role: { $ne: 'admin' } });
    
    console.log('✅ All data cleared successfully (admin preserved)');
  }
}
