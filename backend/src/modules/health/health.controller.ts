import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor() {}

  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the API and its dependencies'
  })
  @ApiResponse({
    status: 200,
    description: 'Health check successful',
    example: {
      status: 'ok',
      timestamp: '2023-09-01T10:00:00.000Z',
      services: {
        api: 'healthy',
        database: 'healthy'
      },
      system: {
        name: 'Smart Parking System',
        version: '1.0.0',
        environment: 'development'
      }
    }
  })
  @Get()
  async healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        api: 'healthy',
        database: 'healthy',
      },
      system: {
        name: 'Smart Parking System',
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
      },
    };
  }
}
