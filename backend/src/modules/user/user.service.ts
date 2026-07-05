import { Injectable, ConflictException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from './entities/user.entity';
import { CreateUserDto, UserResponseDto } from './dto/user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    const { username, email, password, role = UserRole.USER, firstName, lastName, phone, latitude, longitude, address } = createUserDto;

    // Prevent admin role creation through registration
    if (role === UserRole.ADMIN) {
      throw new ForbiddenException('Admin accounts cannot be created through registration. Please contact system administrator.');
    }

    // Check if user already exists with same email or username
    const existingUser = await this.userModel.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('A user with this email address already exists. Please use a different email or try logging in.');
      }
      if (existingUser.username === username) {
        throw new ConflictException('This username is already taken. Please choose a different username.');
      }
    }

    // Check if phone number already exists (if provided)
    if (phone && phone.trim()) {
      const existingPhoneUser = await this.userModel.findOne({
        'profile.phone': phone.trim()
      });

      if (existingPhoneUser) {
        throw new ConflictException('A user with this phone number already exists. Please use a different phone number.');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with profile and location information
    const user = new this.userModel({
      username,
      email,
      password: hashedPassword,
      role,
      profile: {
        firstName: firstName || '',
        lastName: lastName || '',
        phone: phone || '',
      },
      location: (latitude && longitude) ? {
        latitude,
        longitude,
        address: address || ''
      } : undefined,
      isActive: true
    });

    const savedUser = await user.save();
    return this.toUserResponse(savedUser);
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toUserResponse(user);
  }

  async validateUser(username: string, password: string): Promise<UserDocument | null> {
    const user = await this.findByUsername(username);
    if (user && await bcrypt.compare(password, user.password)) {
      return user;
    }
    return null;
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.userModel.find().exec();
    return users.map(user => this.toUserResponse(user));
  }

  async updateProfile(id: string, updateData: any): Promise<UserResponseDto> {
    // Validate phone number uniqueness (if being updated and not empty)
    if (updateData.phone && updateData.phone.trim()) {
      const existingPhoneUser = await this.userModel.findOne({
        'profile.phone': updateData.phone.trim(),
        _id: { $ne: id } // Exclude current user
      });

      if (existingPhoneUser) {
        throw new ConflictException('A user with this phone number already exists. Please use a different phone number.');
      }
    }

    const user = await this.userModel.findByIdAndUpdate(
      id,
      { 
        $set: {
          'profile.firstName': updateData.firstName,
          'profile.lastName': updateData.lastName,
          'profile.phone': updateData.phone?.trim() || '',
        }
      },
      { new: true }
    ).exec();
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return this.toUserResponse(user);
  }

  async deleteUser(id: string): Promise<void> {
    // Check if user is admin before deleting
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Prevent deletion of admin users
    if (user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Admin accounts cannot be deleted');
    }

    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('User not found');
    }
  }

  private toUserResponse(user: UserDocument): UserResponseDto {
    return {
      _id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
      profile: user.profile,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
