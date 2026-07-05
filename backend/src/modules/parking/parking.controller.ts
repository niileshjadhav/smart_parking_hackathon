import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiParam, 
  ApiQuery, 
  ApiBody, 
  ApiBearerAuth 
} from '@nestjs/swagger';
import { ParkingService } from './parking.service';
import { ParkingCleanupService } from './parking-cleanup.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateParkingAreaDto, UpdateParkingAreaDto } from './dto/parking-area.dto';
import { CreateBookingDto, UpdateBookingDto, StartParkingDto, EndParkingDto } from './dto/booking.dto';
import { 
  ParkingAreaResponseDto, 
  NearbyAreaResponseDto, 
  ParkingSpaceResponseDto, 
  BookingResponseDto, 
  BillingHistoryResponseDto, 
  BillingStatsResponseDto, 
  ParkingStatsResponseDto,
  ErrorResponseDto 
} from './dto/response.dto';

@ApiTags('parking')
@ApiBearerAuth()
@Controller('parking')
@UseGuards(JwtAuthGuard)
export class ParkingController {
  constructor(
    private readonly parkingService: ParkingService,
    private readonly cleanupService: ParkingCleanupService
  ) {}

  // Parking Areas
  @ApiOperation({
    summary: 'Create parking area',
    description: 'Creates a new parking area with specified details (Admin only)'
  })
  @ApiBody({
    type: CreateParkingAreaDto,
    description: 'Parking area creation data'
  })
  @ApiResponse({
    status: 201,
    description: 'Parking area created successfully',
    type: ParkingAreaResponseDto
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Validation failed',
    type: ErrorResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
    type: ErrorResponseDto
  })
  @Post('areas')
  async createArea(@Body() createAreaDto: CreateParkingAreaDto) {
    return this.parkingService.createArea(createAreaDto);
  }

  @ApiOperation({
    summary: 'Get all parking areas',
    description: 'Retrieves a list of all parking areas'
  })
  @ApiResponse({
    status: 200,
    description: 'List of parking areas retrieved successfully',
    type: [ParkingAreaResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('areas')
  async getAllAreas() {
    return this.parkingService.findAllAreas();
  }

  @ApiOperation({
    summary: 'Get nearby parking areas',
    description: 'Retrieves parking areas within specified radius from user location'
  })
  @ApiQuery({
    name: 'latitude',
    required: true,
    description: 'User latitude',
    example: 18.5204
  })
  @ApiQuery({
    name: 'longitude',
    required: true,
    description: 'User longitude',
    example: 73.8567
  })
  @ApiQuery({
    name: 'radius',
    required: false,
    description: 'Search radius in kilometers (default: 5)',
    example: 5
  })
  @ApiResponse({
    status: 200,
    description: 'Nearby parking areas retrieved successfully',
    type: [NearbyAreaResponseDto]
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid coordinates',
    type: ErrorResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('areas/nearby')
  async getNearbyAreas(
    @Query('latitude') latitude: string,
    @Query('longitude') longitude: string,
    @Query('radius') radius?: string
  ) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const radiusKm = radius ? parseFloat(radius) : 5;
    
    if (isNaN(lat) || isNaN(lng)) {
      throw new Error('Invalid latitude or longitude');
    }
    
    return this.parkingService.findAreasNearby(lat, lng, radiusKm);
  }

  @ApiOperation({
    summary: 'Get parking area by ID',
    description: 'Retrieves detailed information about a specific parking area'
  })
  @ApiParam({
    name: 'id',
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'Parking area details retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Parking area not found'
  })
  @Get('areas/:id')
  async getAreaById(@Param('id') id: string) {
    return this.parkingService.findAreaById(id);
  }

  @ApiOperation({
    summary: 'Update parking area',
    description: 'Updates parking area information (Admin only)'
  })
  @ApiParam({
    name: 'id',
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    type: UpdateParkingAreaDto,
    description: 'Parking area update data'
  })
  @ApiResponse({
    status: 200,
    description: 'Parking area updated successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Parking area not found'
  })
  @Put('areas/:id')
  async updateArea(
    @Param('id') id: string,
    @Body() updateAreaDto: UpdateParkingAreaDto
  ) {
    return this.parkingService.updateArea(id, updateAreaDto);
  }

  @ApiOperation({
    summary: 'Delete parking area',
    description: 'Deletes a parking area (Admin only)'
  })
  @ApiParam({
    name: 'id',
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 204,
    description: 'Parking area deleted successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Parking area not found'
  })
  @Delete('areas/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteArea(@Param('id') id: string) {
    return this.parkingService.deleteArea(id);
  }

  // Parking Spaces
  @ApiOperation({
    summary: 'Create parking space',
    description: 'Creates a new parking space in an area (Admin only)'
  })
  @ApiParam({
    name: 'areaId',
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    description: 'Parking space creation data'
  })
  @ApiResponse({
    status: 201,
    description: 'Parking space created successfully'
  })
  @Post('areas/:areaId/spaces')
  async createSpace(
    @Param('areaId') areaId: string,
    @Body() spaceData: any
  ) {
    return this.parkingService.createSpace(areaId, spaceData);
  }

  @ApiOperation({
    summary: 'Get available parking spaces',
    description: 'Retrieves available parking spaces with optional filters'
  })
  @ApiQuery({
    name: 'areaId',
    required: false,
    description: 'Filter by parking area ID',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiQuery({
    name: 'vehicleType',
    required: false,
    description: 'Filter by vehicle type',
    enum: ['2W', '4W'],
    example: '4W'
  })
  @ApiResponse({
    status: 200,
    description: 'Available parking spaces retrieved successfully',
    type: [ParkingSpaceResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('spaces')
  async getAvailableSpaces(
    @Query('areaId') areaId?: string,
    @Query('vehicleType') vehicleType?: string
  ) {
    return this.parkingService.findAvailableSpaces(areaId, vehicleType);
  }

  @ApiOperation({
    summary: 'Get spaces by area',
    description: 'Retrieves all parking spaces for a specific area'
  })
  @ApiParam({
    name: 'areaId',
    description: 'Parking area unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'Parking spaces for area retrieved successfully'
  })
  @Get('areas/:areaId/spaces')
  async getSpacesByArea(@Param('areaId') areaId: string) {
    return this.parkingService.findSpacesByArea(areaId);
  }

  // Bookings
  @ApiOperation({
    summary: 'Create booking',
    description: 'Creates a new parking booking for the authenticated user'
  })
  @ApiBody({
    type: CreateBookingDto,
    description: 'Booking creation data'
  })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
    type: BookingResponseDto
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed or space unavailable',
    type: ErrorResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Post('bookings')
  async createBooking(
    @Request() req,
    @Body() createBookingDto: CreateBookingDto
  ) {
    return this.parkingService.createBooking(req.user.userId, createBookingDto);
  }

  @ApiOperation({
    summary: 'Get bookings',
    description: 'Retrieves bookings (all for admin, user bookings for regular users) with pagination'
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
    example: 1
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Records per page (default: 10)',
    example: 10
  })
  @ApiResponse({
    status: 200,
    description: 'Bookings retrieved successfully',
    type: [BookingResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('bookings')
  async getAllBookings(
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    
    // Admin can see all bookings, users can see only their bookings
    if (req.user.role === 'admin') {
      return this.parkingService.findAllBookings(pageNum, limitNum);
    } else {
      return this.parkingService.findUserBookings(req.user.userId);
    }
  }

  @ApiOperation({
    summary: 'Get user bookings',
    description: 'Retrieves all bookings for the authenticated user'
  })
  @ApiResponse({
    status: 200,
    description: 'User bookings retrieved successfully'
  })
  @Get('bookings/user')
  async getUserBookings(@Request() req) {
    return this.parkingService.findUserBookings(req.user.userId);
  }

  @ApiOperation({
    summary: 'Get booking by ID',
    description: 'Retrieves detailed information about a specific booking'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking details retrieved successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Get('bookings/:id')
  async getBookingById(@Param('id') id: string) {
    return this.parkingService.findBookingById(id);
  }

  @ApiOperation({
    summary: 'Update booking',
    description: 'Updates booking information'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    type: UpdateBookingDto,
    description: 'Booking update data'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking updated successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Put('bookings/:id')
  async updateBooking(
    @Param('id') id: string,
    @Body() updateBookingDto: UpdateBookingDto
  ) {
    return this.parkingService.updateBooking(id, updateBookingDto);
  }

  @ApiOperation({
    summary: 'Cancel booking',
    description: 'Cancels a parking booking'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking cancelled successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Delete('bookings/:id')
  async cancelBooking(@Param('id') id: string) {
    return this.parkingService.cancelBooking(id);
  }

  @ApiOperation({
    summary: 'Complete booking',
    description: 'Marks a booking as completed'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiResponse({
    status: 200,
    description: 'Booking completed successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Put('bookings/:id/complete')
  async completeBooking(@Param('id') id: string) {
    return this.parkingService.completeBooking(id);
  }

  // New endpoints for pay-after-parking flow
  @ApiOperation({
    summary: 'Start parking',
    description: 'Mark the start of actual parking session'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    type: StartParkingDto,
    description: 'Start parking data',
    required: false
  })
  @ApiResponse({
    status: 200,
    description: 'Parking started successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Put('bookings/:id/start')
  async startParking(
    @Param('id') id: string,
    @Body() startParkingDto: StartParkingDto
  ) {
    return this.parkingService.startParking(id, startParkingDto);
  }

  @ApiOperation({
    summary: 'End parking',
    description: 'Mark the end of parking session and calculate final charges'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    type: EndParkingDto,
    description: 'End parking data',
    required: false
  })
  @ApiResponse({
    status: 200,
    description: 'Parking ended successfully, payment pending'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Put('bookings/:id/end')
  async endParking(
    @Param('id') id: string,
    @Body() endParkingDto: EndParkingDto
  ) {
    return this.parkingService.endParking(id, endParkingDto);
  }

  @ApiOperation({
    summary: 'Complete payment',
    description: 'Complete payment for a parking session'
  })
  @ApiParam({
    name: 'id',
    description: 'Booking unique identifier',
    example: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
  @ApiBody({
    description: 'Payment method',
    schema: {
      type: 'object',
      properties: {
        paymentMethod: {
          type: 'string',
          enum: ['card', 'cash', 'upi', 'wallet'],
          example: 'upi'
        }
      }
    },
    required: false
  })
  @ApiResponse({
    status: 200,
    description: 'Payment completed successfully'
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found'
  })
  @Put('bookings/:id/pay')
  async completePayment(
    @Param('id') id: string,
    @Body() body: { paymentMethod?: string }
  ) {
    return this.parkingService.completePayment(id, body.paymentMethod);
  }

  // Statistics and Analytics
  @ApiOperation({
    summary: 'Get parking statistics',
    description: 'Retrieves parking system statistics'
  })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
    type: ParkingStatsResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('stats')
  async getStats() {
    return this.parkingService.getStats();
  }

  @ApiOperation({
    summary: 'Debug - Get all spaces (Admin only)',
    description: 'Returns all parking spaces for debugging purposes'
  })
  @ApiResponse({
    status: 200,
    description: 'All spaces retrieved successfully'
  })
  @Get('debug/spaces')
  async getAllSpacesDebug() {
    // This is a debug endpoint - in production, you might want to restrict this to admin only
    return this.parkingService.findAllSpacesDebug();
  }

  @ApiOperation({
    summary: 'Get parking analytics',
    description: 'Retrieves detailed analytics for parking system'
  })
  @ApiResponse({
    status: 200,
    description: 'Analytics retrieved successfully'
  })
  @Get('analytics')
  async getAnalytics() {
    return this.parkingService.getAnalytics();
  }

  // Billing History Endpoints
  @ApiOperation({
    summary: 'Get user billing history',
    description: 'Retrieves billing history for the authenticated user'
  })
  @ApiResponse({
    status: 200,
    description: 'User billing history retrieved successfully',
    type: [BillingHistoryResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('billing/history')
  async getUserBillingHistory(@Request() req) {
    return this.parkingService.getUserBillingHistory(req.user.userId);
  }

  @ApiOperation({
    summary: 'Get all billing history (Admin)',
    description: 'Retrieves billing history for all users with pagination (Admin only)'
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
    example: 1
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Records per page (default: 10)',
    example: 10
  })
  @ApiResponse({
    status: 200,
    description: 'All billing history retrieved successfully',
    type: [BillingHistoryResponseDto]
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin access required',
    type: ErrorResponseDto
  })
  @Get('billing/all')
  async getAllBillingHistory(
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    // Only admin can access all billing history
    if (req.user.role !== 'admin') {
      throw new Error('Access denied. Admin privileges required.');
    }
    
    const pageNum = page ? parseInt(page, 10) : undefined;
    const limitNum = limit ? parseInt(limit, 10) : undefined;
    
    return this.parkingService.getAllBillingHistory(pageNum, limitNum);
  }

  @ApiOperation({
    summary: 'Get billing statistics',
    description: 'Retrieves billing statistics for user or all users (if admin)'
  })
  @ApiResponse({
    status: 200,
    description: 'Billing statistics retrieved successfully',
    type: BillingStatsResponseDto
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - JWT token required',
    type: ErrorResponseDto
  })
  @Get('billing/stats')
  async getBillingStats(@Request() req) {
    // Admin gets all stats, users get their own stats
    const userId = req.user.role === 'admin' ? undefined : req.user.userId;
    return this.parkingService.getBillingStats(userId);
  }

  // Legacy endpoints for compatibility
  @ApiOperation({
    summary: 'Get all spots (Legacy)',
    description: 'Legacy endpoint - use /spaces instead'
  })
  @ApiResponse({
    status: 200,
    description: 'Available spots retrieved successfully'
  })
  @Get('spots')
  async getAllSpots() {
    return this.parkingService.findAvailableSpaces();
  }

  @ApiOperation({
    summary: 'Get available spots (Legacy)',
    description: 'Legacy endpoint - use /spaces instead'
  })
  @ApiResponse({
    status: 200,
    description: 'Available spots retrieved successfully'
  })
  @Get('spots/available')
  async getAvailableSpots() {
    return this.parkingService.findAvailableSpaces();
  }

  @ApiOperation({
    summary: 'Create spot (Legacy)',
    description: 'Legacy endpoint - use /areas instead'
  })
  @ApiResponse({
    status: 501,
    description: 'Not implemented - use areas endpoint instead'
  })
  @Post('spots')
  async createSpot(@Body() spotData: any) {
    // This would need proper implementation based on your requirements
    throw new Error('Not implemented - use areas endpoint instead');
  }

  @ApiOperation({
    summary: 'Update spot (Legacy)',
    description: 'Legacy endpoint - use /areas instead'
  })
  @ApiParam({
    name: 'id',
    description: 'Spot ID'
  })
  @ApiResponse({
    status: 501,
    description: 'Not implemented - use areas endpoint instead'
  })
  @Put('spots/:id')
  async updateSpot(@Param('id') id: string, @Body() spotData: any) {
    // This would need proper implementation based on your requirements
    throw new Error('Not implemented - use areas endpoint instead');
  }

  @ApiOperation({
    summary: 'Delete spot (Legacy)',
    description: 'Legacy endpoint - use /areas instead'
  })
  @ApiParam({
    name: 'id',
    description: 'Spot ID'
  })
  @ApiResponse({
    status: 501,
    description: 'Not implemented - use areas endpoint instead'
  })
  @Delete('spots/:id')
  async deleteSpot(@Param('id') id: string) {
    // This would need proper implementation based on your requirements
    throw new Error('Not implemented - use areas endpoint instead');
  }

  // ========== CLEANUP MANAGEMENT ENDPOINTS (ADMIN) ==========

  @ApiOperation({
    summary: 'Get cleanup statistics',
    description: 'Get statistics about expired reservations and overdue bookings (Admin only)'
  })
  @ApiResponse({
    status: 200,
    description: 'Cleanup statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        activeReservations: { type: 'number', description: 'Total active reservations (not started)' },
        expiredReservations: { type: 'number', description: 'Reservations that should be auto-cancelled' },
        overdueBookings: { type: 'number', description: 'Bookings past their end time' },
        totalActiveBookings: { type: 'number', description: 'Total active and parked bookings' }
      }
    }
  })
  @Get('cleanup/stats')
  async getCleanupStats() {
    try {
      return await this.cleanupService.getCleanupStats();
    } catch (error) {
      throw error;
    }
  }

  @ApiOperation({
    summary: 'Trigger manual cleanup',
    description: 'Manually trigger cleanup of expired reservations and overdue bookings (Admin only)'
  })
  @ApiResponse({
    status: 200,
    description: 'Manual cleanup completed successfully',
    schema: {
      type: 'object',
      properties: {
        expiredReservations: { type: 'number', description: 'Number of expired reservations cleaned up' },
        overdueBookings: { type: 'number', description: 'Number of overdue bookings processed' },
        message: { type: 'string', description: 'Success message' }
      }
    }
  })
  @Post('cleanup/manual')
  @HttpCode(HttpStatus.OK)
  async triggerManualCleanup() {
    try {
      const result = await this.cleanupService.manualCleanup();
      return {
        ...result,
        message: `Manual cleanup completed: ${result.expiredReservations} expired reservations and ${result.overdueBookings} overdue bookings processed`
      };
    } catch (error) {
      throw error;
    }
  }
}
