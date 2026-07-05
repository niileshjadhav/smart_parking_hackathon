import React, { useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Tabs,
  Tab,
} from '@mui/material'
import { DirectionsCar, AdminPanelSettings, LocalParking, History, Receipt } from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import ParkingSlots from '../components/ParkingSlots'
import BookingHistory from '../components/BookingHistory'
import BillingHistory from '../components/BillingHistory'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {user?.role === 'admin' ? <AdminPanelSettings /> : <DirectionsCar />}
          Welcome, {user?.username}!
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip 
            label={user?.role || 'User'} 
            color={user?.role === 'admin' ? 'secondary' : 'primary'}
            icon={user?.role === 'admin' ? <AdminPanelSettings /> : <DirectionsCar />}
          />
          <Button 
            variant="outlined" 
            color="secondary" 
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Box>
      </Box>

      {/* User Info Card */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Typography variant="h6" gutterBottom>
              Account Information
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Username:</strong> {user?.username}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Email:</strong> {user?.email || 'Not provided'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              <strong>Role:</strong> {user?.role}
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ textAlign: 'center', bgcolor: user?.role === 'admin' ? 'secondary.light' : 'primary.light' }}>
              <CardContent>
                <Typography variant="h6" color="white">
                  {user?.role === 'admin' ? 'Admin Dashboard' : 'User Dashboard'}
                </Typography>
                <Typography variant="body2" color="white">
                  {user?.role === 'admin' 
                    ? 'Manage parking system' 
                    : 'Book and manage parking'
                  }
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      {/* Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
          <Tab 
            icon={<LocalParking />} 
            label="Parking Slots" 
            iconPosition="start"
          />
          <Tab 
            icon={<History />} 
            label="Booking History" 
            iconPosition="start"
          />
          <Tab 
            icon={<Receipt />} 
            label="Billing History" 
            iconPosition="start"
          />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      <Box>
        {activeTab === 0 && <ParkingSlots />}
        {activeTab === 1 && <BookingHistory />}
        {activeTab === 2 && <BillingHistory />}
      </Box>
    </Box>
  )
}

export default Dashboard
