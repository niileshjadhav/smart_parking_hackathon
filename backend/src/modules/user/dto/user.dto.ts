import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @ApiProperty({
    description: 'Username for the new user',
    example: 'john_doe',
    required: true
  })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john@example.com',
    required: true
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password (minimum 6 characters)',
    example: 'SecurePassword123!',
    required: true,
    minLength: 6
  })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({
    description: 'User role',
    enum: UserRole,
    example: UserRole.USER,
    default: UserRole.USER
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'User first name',
    example: 'John'
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({
    description: 'User last name',
    example: 'Doe'
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({
    description: 'User phone number',
    example: '+91-9876543210'
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'User location latitude',
    example: 18.5204
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({
    description: 'User location longitude',
    example: 73.8567
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional({
    description: 'User address',
    example: 'Pune, Maharashtra, India'
  })
  @IsOptional()
  @IsString()
  address?: string;
}

export class LoginDto {
  @ApiProperty({
    description: 'Username for login',
    example: 'john_doe',
    required: true
  })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({
    description: 'User password',
    example: 'SecurePassword123!',
    required: true
  })
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class UserResponseDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  _id: string;

  @ApiProperty({
    description: 'Username',
    example: 'john_doe'
  })
  username: string;

  @ApiProperty({
    description: 'User email',
    example: 'john@example.com'
  })
  email: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRole,
    example: UserRole.USER
  })
  role: UserRole;

  @ApiProperty({
    description: 'User profile information',
    example: {
      firstName: 'John',
      lastName: 'Doe',
      phone: '+91-9876543210'
    }
  })
  profile: {
    firstName: string;
    lastName: string;
    phone: string;
  };

  @ApiProperty({
    description: 'Account creation date',
    example: '2023-09-01T10:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2023-09-01T10:00:00.000Z'
  })
  updatedAt: Date;
}
