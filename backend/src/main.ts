import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    
    // Enable CORS for frontend
    app.enableCors({
      origin: ['http://localhost:5173','https://externally-allowed-osprey.ngrok-free.app'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });

    // Global validation pipe
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }));

    // Swagger configuration
    const config = new DocumentBuilder()
      .setTitle('Smart Parking System API')
      .setDescription(`
        Comprehensive API documentation for the Smart Parking System with location-based parking discovery.
        
        ## Features
        - 🏢 **Area-based parking management** with automatic space generation
        - 📍 **Geolocation-based discovery** (5km radius with search fallback)
        - 💳 **Complete billing system** with transaction history
        - 📊 **Analytics and statistics** for admin management
        - 🔐 **JWT-based authentication** with role-based access
        - 🗺️ **Interactive map views** with parking area markers
        
        ## Getting Started
        1. Register an account or login with existing credentials
        2. For users: Your location will be captured for nearby parking discovery
        3. For admins: Access administrative features for managing parking areas
        
        ## Authentication
        Most endpoints require Bearer token authentication. Use the 'Authorize' button above to set your JWT token.
      `)
      .setVersion('2.0')
      .setContact('Smart Parking Team', 'https://smartparking.com', 'admin@smartparking.com')
      .setLicense('MIT', 'https://opensource.org/licenses/MIT')
      .addTag('auth', 'User authentication and registration')
      .addTag('users', 'User profile management')
      .addTag('parking', 'Parking areas, spaces, and bookings management')
      .addTag('health', 'System health and status checks')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter your JWT token (obtain from /auth/login)',
          in: 'header',
        },
        'JWT-auth',
      )
      .addServer('http://localhost:3001', 'Development server')
      .addServer('https://api.smartparking.com', 'Production server')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
      customfavIcon: '/favicon.ico',
      customJs: [
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
      ],
      customCssUrl: [
        'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
      ],
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: 'none',
        filter: true,
        showRequestHeaders: true,
        tryItOutEnabled: true,
        syntaxHighlight: {
          theme: 'agate'
        },
        defaultModelsExpandDepth: 1,
        defaultModelRendering: 'example',
        showExtensions: true,
        showCommonExtensions: true,
        deepLinking: true
      }
    });

    const port = process.env.PORT || 3001;
    await app.listen(port);
    
    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`📖 API Documentation: http://localhost:${port}/api`);
    console.log(`📊 Swagger JSON: http://localhost:${port}/api-json`);
  } catch (error) {
    console.error('❌ Error starting the application:', error);
    process.exit(1);
  }
}

bootstrap();
