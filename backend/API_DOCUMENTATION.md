# Smart Parking System API Documentation

## Overview

The Smart Parking System API provides comprehensive parking management capabilities with location-based discovery, real-time availability tracking, and integrated billing functionality.

## Base URL

- **Development**: `http://localhost:3001`
- **Production**: `https://api.smartparking.com`

## Interactive Documentation

- **Swagger UI**: `/api`
- **API Schema**: `/api-json`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

Obtain tokens through the `/auth/login` endpoint.

## Quick Start

### 1. User Registration
```bash
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+91-9876543210",
  "location": {
    "latitude": 18.5204,
    "longitude": 73.8567,
    "address": "Pune, Maharashtra"
  }
}
```

### 2. User Login
```bash
POST /auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securePassword123"
}
```

### 3. Find Nearby Parking Areas
```bash
GET /parking/areas/nearby?latitude=18.5204&longitude=73.8567&radius=5
Authorization: Bearer <token>
```

### 4. Create a Booking
```bash
POST /parking/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "areaId": "64f1a2b3c4d5e6f7g8h9i0j1",
  "vehicleNumber": "MH12AB1234",
  "vehicleType": "4W",
  "duration": 2,
  "paymentMethod": "upi"
}
```

## API Endpoints Overview

### Authentication (`/auth`)
- `POST /auth/register` - Register new user
- `POST /auth/login` - User authentication

### User Management (`/users`)
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update profile
- `GET /users` - Get all users (Admin)
- `DELETE /users/:id` - Delete user (Admin)

### Parking Management (`/parking`)

#### Areas
- `POST /parking/areas` - Create parking area (Admin)
- `GET /parking/areas` - List all areas
- `GET /parking/areas/nearby` - Find nearby areas
- `GET /parking/areas/:id` - Get area details
- `PUT /parking/areas/:id` - Update area (Admin)
- `DELETE /parking/areas/:id` - Delete area (Admin)

#### Spaces
- `POST /parking/areas/:areaId/spaces` - Create spaces (Admin)
- `GET /parking/spaces` - Get available spaces
- `GET /parking/areas/:areaId/spaces` - Get area spaces

#### Bookings
- `POST /parking/bookings` - Create booking
- `GET /parking/bookings` - Get bookings
- `GET /parking/bookings/user` - Get user bookings
- `GET /parking/bookings/:id` - Get booking details
- `PUT /parking/bookings/:id` - Update booking
- `DELETE /parking/bookings/:id` - Cancel booking
- `PUT /parking/bookings/:id/complete` - Complete booking

#### Analytics
- `GET /parking/stats` - System statistics
- `GET /parking/analytics` - Detailed analytics
- `GET /parking/debug/spaces` - Debug spaces (Admin)

#### Billing
- `GET /parking/billing/history` - User billing history
- `GET /parking/billing/all` - All billing history (Admin)
- `GET /parking/billing/stats` - Billing statistics

### Health Check (`/health`)
- `GET /health` - System health status

## Key Features

### 🌍 Geolocation-Based Discovery
- Automatic location capture during registration
- 5km radius parking discovery
- Distance-based sorting
- Search fallback for manual area selection

### 🏢 Comprehensive Area Management
- GPS coordinate-based area creation
- Automatic parking space generation
- Real-time availability tracking
- Flexible pricing by vehicle type

### 💳 Integrated Billing System
- Automatic cost calculation
- Multiple payment methods (Card, UPI, Cash, Wallet)
- Detailed transaction history
- Revenue analytics and reporting

### 📊 Advanced Analytics
- Occupancy rate tracking
- Revenue trends and forecasting
- Vehicle type distribution
- Payment method analysis

### 🔐 Secure Authentication
- JWT-based authentication
- Role-based access control (User/Admin)
- Token persistence and refresh

## Data Models

### Parking Area
```typescript
{
  _id: string;
  name: string;
  location: string;
  description?: string;
  totalSpaces: number;
  availableSpaces: number;
  coordinates: { lat: number; lng: number };
  pricePerHour: { '2W': number; '4W': number };
  amenities?: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Parking Space
```typescript
{
  _id: string;
  number: string;
  vehicleType: '2W' | '4W';
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  areaId: string;
  section?: string;
  floor?: number;
  pricePerHour: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Booking
```typescript
{
  _id: string;
  userId: string;
  areaId: string;
  spaceId: string;
  vehicleNumber: string;
  vehicleType: '2W' | '4W';
  startTime: Date;
  endTime: Date;
  totalCost: number;
  status: 'active' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentMethod: 'card' | 'cash' | 'upi' | 'wallet';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## Response Codes

| Code | Description |
|------|-------------|
| 200  | Success |
| 201  | Created |
| 400  | Bad Request - Validation Error |
| 401  | Unauthorized - Invalid Token |
| 403  | Forbidden - Insufficient Permissions |
| 404  | Not Found |
| 500  | Internal Server Error |

## Error Handling

All errors follow a consistent format:

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": ["vehicleNumber should not be empty"]
}
```

## Rate Limiting

- Standard endpoints: 100 requests per minute
- Authentication endpoints: 10 requests per minute
- Admin endpoints: 200 requests per minute

## Support

For API support and questions:
- Email: admin@smartparking.com
- Documentation: [API Docs](/api)
- GitHub: [Smart Parking Repository](https://github.com/smartparking/api)

## Version History

### v2.0 (Current)
- Enhanced geolocation-based discovery
- Comprehensive billing system
- Advanced analytics dashboard
- Improved Swagger documentation
- Location-aware parking recommendations

### v1.0
- Basic parking area management
- Simple booking system
- User authentication
- Basic reporting

---

*Last updated: August 12, 2025*
