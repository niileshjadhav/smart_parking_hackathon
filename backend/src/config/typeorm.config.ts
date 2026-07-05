import { MongooseModuleOptions } from '@nestjs/mongoose';

export const getMongoConfig = (): MongooseModuleOptions => {
  return {
    uri: process.env.DATABASE_URL || 'mongodb://localhost:27017/smart_parking_system',
    connectionFactory: (connection) => {
      connection.on('connected', () => {
        console.log('✅ MongoDB connected successfully');
      });
      connection.on('disconnected', () => {
        console.log('❌ MongoDB disconnected');
      });
      connection.on('error', (error) => {
        console.error('❌ MongoDB connection error:', error);
      });
      return connection;
    },
  };
};

export const mongoConfig = {
  uri: process.env.DATABASE_URL || 'mongodb://localhost:27017/smart_parking_system',
};
