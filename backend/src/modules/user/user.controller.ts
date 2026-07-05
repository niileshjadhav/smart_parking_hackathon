import { Controller, Get, Put, Delete, UseGuards, Request, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { UserResponseDto } from './dto/user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({
    summary: 'Get user profile',
    description: 'Retrieves the authenticated user\'s profile information'
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: UserResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return this.userService.findById(req.user.userId);
  }

  @ApiOperation({
    summary: 'Update user profile',
    description: 'Updates the authenticated user\'s profile information'
  })
  @ApiBody({
    description: 'Profile update data',
    examples: {
      example1: {
        summary: 'Update basic info',
        value: {
          firstName: 'John',
          lastName: 'Doe',
          phone: '+91-9876543210'
        }
      }
    }
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: UserResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Put('profile')
  async updateProfile(@Request() req, @Body() updateData: any) {
    return this.userService.updateProfile(req.user.userId, updateData);
  }

  @ApiOperation({
    summary: 'Get all users',
    description: 'Retrieves a list of all registered users (Admin only)'
  })
  @ApiResponse({
    status: 200,
    description: 'List of users retrieved successfully',
    type: [UserResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required'
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllUsers(@Request() req) {
    // Only admins can get all users
    if (req.user.role !== 'admin') {
      throw new Error('Unauthorized - Admin access required');
    }
    return this.userService.findAll();
  }

  @ApiOperation({
    summary: 'Delete user',
    description: 'Deletes a user account by ID (Admin only)'
  })
  @ApiParam({
    name: 'id',
    description: 'User unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required'
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required'
  })
  @ApiResponse({
    status: 404,
    description: 'User not found'
  })
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteUser(@Request() req, @Param('id') id: string) {
    // Only admins can delete users
    if (req.user.role !== 'admin') {
      throw new Error('Unauthorized - Admin access required');
    }
    return this.userService.deleteUser(id);
  }
}
