# Smart Parking System

A modern Smart Parking System built with React, NestJS, and real-time monitoring capabilities.

## Features

- **User Authentication**: Secure sign up and sign in flow
- **Role-based Access**: User and Admin roles
- **Responsive Design**: Works on desktop and mobile
- **JWT Authentication**: Secure authentication system
- **Modern UI**: Built with Material-UI (MUI)

## Tech Stack

### Frontend
- React 18
- Material-UI (MUI) v5
- React Router v6
- Axios for API calls
- Vite for development

### Backend
- NestJS
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing
- Class Validator for input validation

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Smart_Parking_System
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=mongodb://localhost:27017/smart_parking_system
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=3001
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start MongoDB** (if using local installation)
   ```bash
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm run start:dev
   ```
   The backend will run on `http://localhost:3001`

3. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

### User Roles

- **User**: Can manage parking reservations and view available spots
- **Admin**: Can manage parking spots, view analytics, and moderate the system

### API Endpoints

#### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user

#### Users
- `GET /users/profile` - Get user profile (protected)

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # Authentication module
│   │   │   ├── user/          # User management module
│   │   │   └── health/        # Health check module
│   │   ├── common/            # Common utilities
│   │   ├── config/            # Configuration files
│   │   ├── main.ts            # Application entry point
│   │   └── app.module.ts      # Root module
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/        # Reusable components
    │   ├── pages/             # Page components
    │   ├── context/           # React Context providers
    │   ├── services/          # API services
    │   ├── styles/            # CSS styles
    │   └── main.jsx           # Application entry point
    └── package.json
```

## Development

### Backend Development
- Run `npm run start:dev` for hot reload
- Use `npm run build` to build for production
- Run `npm start` to start production server

### Frontend Development
- Run `npm run dev` for development server
- Use `npm run build` to build for production
- Run `npm run preview` to preview production build

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=mongodb://localhost:27017/smart_parking_system
JWT_SECRET=your_super_secret_jwt_key_here
PORT=3001
```

## Database Schema

### Users Collection
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  role: String (user|admin),
  profile: {
    firstName: String,
    lastName: String,
    phone: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check the DATABASE_URL in your .env file
   - For MongoDB Atlas, ensure your IP is whitelisted

2. **CORS Errors**
   - Check that the frontend URL is included in the backend CORS configuration
   - Verify the API base URL in the frontend auth service

3. **Authentication Issues**
   - Ensure JWT_SECRET is set in the backend .env file
   - Check that tokens are being stored correctly in localStorage

4. **Port Conflicts**
   - Backend runs on port 3001 by default
   - Frontend runs on port 5173 by default
   - Change ports in the respective configuration files if needed

## Future Enhancements

- [ ] Real-time parking spot availability
- [ ] Parking reservation system
- [ ] Payment integration
- [ ] Mobile app with geolocation
- [ ] Analytics dashboard for admins
- [ ] Notification system
- [ ] QR code parking passes
- [ ] Integration with parking sensors

## Support

If you encounter any issues or have questions, please create an issue in the repository or contact the development team.
