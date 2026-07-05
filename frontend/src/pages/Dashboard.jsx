import React, { useState, useEffect } from 'react'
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
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
} from '@mui/material'
import { 
  DirectionsCar, 
  AdminPanelSettings, 
  LocalParking, 
  History,
  LocationOn,
  Search,
  Map
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { parkingAPI } from '../services/parkingService'
import AreaSelection from '../components/AreaSelection'
import MapView from '../components/MapView'
import BookingHistory from '../components/BookingHistory'
import BillingHistory from '../components/BillingHistory'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState(0)
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [userLocation, setUserLocation] = useState(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [searchDialogOpen, setSearchDialogOpen] = useState(false)
  const [searchLocation, setSearchLocation] = useState('')

  useEffect(() => {
    loadParkingAreas()
  }, [])

  const loadParkingAreas = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Check if user has location from registration
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
      if (storedUser.location && storedUser.location.latitude && storedUser.location.longitude) {
        setUserLocation(storedUser.location)
        await loadNearbyAreas(storedUser.location.latitude, storedUser.location.longitude)
      } else {
        // Try to get current location
        await getCurrentLocation()
      }
    } catch (error) {
      console.error('Error loading parking areas:', error)
      setError('Failed to load parking areas')
      // Load all areas as fallback
      await loadAllAreas()
    } finally {
      setLoading(false)
    }
  }

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      setLocationLoading(true)
      
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords
            const location = { latitude, longitude }
            setUserLocation(location)
            await loadNearbyAreas(latitude, longitude)
            setLocationLoading(false)
            resolve(location)
          },
          (error) => {
            setLocationLoading(false)
            loadAllAreas()
            reject(error)
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          }
        )
      } else {
        setLocationLoading(false)
        loadAllAreas()
        reject(new Error('Geolocation not supported'))
      }
    })
  }

  const loadNearbyAreas = async (latitude, longitude) => {
    try {
      const nearbyAreas = await parkingAPI.getNearbyAreas(latitude, longitude, 5)
      setAreas(nearbyAreas)
      
      if (nearbyAreas.length === 0) {
        setError('No parking areas found within 5km. Showing all available areas.')
        await loadAllAreas()
      }
    } catch (error) {
      console.error('Error loading nearby areas:', error)
      setError('Failed to load nearby areas. Showing all available areas.')
      await loadAllAreas()
    }
  }

  const loadAllAreas = async () => {
    try {
      const allAreas = await parkingAPI.getAllAreas()
      setAreas(allAreas)
    } catch (error) {
      console.error('Error loading all areas:', error)
      setError('Failed to load parking areas')
      setAreas([])
    }
  }

  const handleSearchLocation = async () => {
    if (!searchLocation.trim()) return

    // In a real implementation, you'd use geocoding API to convert address to coordinates
    // For now, we'll just search in all areas
    try {
      setLoading(true)
      const allAreas = await parkingAPI.getAllAreas()
      const filteredAreas = allAreas.filter(area => 
        area.name.toLowerCase().includes(searchLocation.toLowerCase()) ||
        area.location.toLowerCase().includes(searchLocation.toLowerCase())
      )
      setAreas(filteredAreas)
      setSearchDialogOpen(false)
      setSearchLocation('')
    } catch (error) {
      setError('Failed to search areas')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const getRoleColor = (role) => {
    return role === 'admin' ? 'warning' : 'primary'
  }

  const getRoleFeatures = (role) => {
    if (role === 'admin') {
      return [
        'Manage all parking areas',
        'Add/remove parking spaces',
        'View all bookings and revenue',
        'Access analytics dashboard',
        'User management'
      ]
    }
    return [
      'Find nearby parking areas',
      'Book parking spaces',
      'View booking history',
      'Pay online securely',
      'Get directions to parking'
    ]
  }

  const tabPanelStyle = {
    mt: 2,
    display: activeTab === 0 ? 'block' : 'none'
  }

  return (
    <Box sx={{ 
      py: 3,
      px: 2,
      minHeight: '100vh'
    }}>
      <Box sx={{ 
        maxWidth: 1200, 
        mx: 'auto',
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        p: 4,
        boxShadow: `
          0 25px 50px rgba(0, 0, 0, 0.15),
          0 0 0 1px rgba(255, 255, 255, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.4)
        `,
        border: '1px solid rgba(255, 255, 255, 0.2)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #2563EB 0%, #06b6d4 50%, #10b981 100%)',
          borderRadius: '24px 24px 0 0',
        }
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h3" gutterBottom sx={{
            fontWeight: 700,
            background: 'linear-gradient(135deg, #1e3a8a, #2563EB, #06b6d4, #10b981)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 0
          }}>
            🚗 Smart Parking Dashboard
          </Typography>
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<LocationOn />}
            onClick={getCurrentLocation}
            disabled={locationLoading}
          >
            {locationLoading ? <CircularProgress size={16} /> : 'Update Location'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<Search />}
            onClick={() => setSearchDialogOpen(true)}
          >
            Search Areas
          </Button>
          {user.role === 'admin' && (
            <Button
              variant="contained"
              color="warning"
              startIcon={<AdminPanelSettings />}
              onClick={() => navigate('/admin')}
            >
              Admin Panel
            </Button>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Your Profile
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Username:</strong> {user.username}
                </Typography>
                <Typography variant="body2">
                  <strong>Email:</strong> {user.email}
                </Typography>
                {user.profile?.firstName && (
                  <Typography variant="body2">
                    <strong>Name:</strong> {user.profile.firstName} {user.profile.lastName}
                  </Typography>
                )}
                {user.profile?.phone && (
                  <Typography variant="body2">
                    <strong>Phone:</strong> {user.profile.phone}
                  </Typography>
                )}
                
                {userLocation && (
                  <Box sx={{ mt: 1 }}>
                    <Chip 
                      icon={<LocationOn />}
                      label="Location Available"
                      color="success"
                      size="small"
                    />
                  </Box>
                )}
                
                <Box sx={{ mt: 1 }}>
                  <Chip 
                    label={user.role.toUpperCase()} 
                    color={getRoleColor(user.role)}
                    icon={user.role === 'admin' ? <AdminPanelSettings /> : <DirectionsCar />}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Stats
              </Typography>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'success.light', borderRadius: 1 }}>
                  <Typography variant="h6" color="white">
                    {areas.filter(a => a.availableSpaces > 5).length}
                  </Typography>
                  <Typography variant="caption" color="white">
                    Available Areas
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'warning.light', borderRadius: 1 }}>
                  <Typography variant="h6" color="white">
                    {areas.filter(a => a.availableSpaces > 0 && a.availableSpaces <= 5).length}
                  </Typography>
                  <Typography variant="caption" color="white">
                    Limited Areas
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'error.light', borderRadius: 1 }}>
                  <Typography variant="h6" color="white">
                    {areas.filter(a => a.availableSpaces === 0).length}
                  </Typography>
                  <Typography variant="caption" color="white">
                    Full Areas
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 1, bgcolor: 'info.light', borderRadius: 1 }}>
                  <Typography variant="h6" color="white">
                    {areas.length}
                  </Typography>
                  <Typography variant="caption" color="white">
                    Total Areas
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Tabs 
                value={activeTab} 
                onChange={handleTabChange} 
                sx={{ borderBottom: 1, borderColor: 'divider' }}
                variant="fullWidth"
              >
                <Tab icon={<Map />} label="Find Parking" />
                <Tab icon={<History />} label="My Bookings" />
                <Tab icon={<LocalParking />} label="Billing History" />
              </Tabs>

              <Box sx={tabPanelStyle}>
                {activeTab === 0 && (
                  <Box>
                    <MapView 
                      areas={areas} 
                      userLocation={userLocation}
                      loading={loading}
                      error={error}
                      onAreaSelect={(area) => {
                      }}
                    />
                    <AreaSelection areas={areas} loading={loading} />
                  </Box>
                )}
              </Box>

              <Box sx={{ mt: 2, display: activeTab === 1 ? 'block' : 'none' }}>
                {activeTab === 1 && (
                  <BookingHistory />
                )}
              </Box>

              <Box sx={{ mt: 2, display: activeTab === 2 ? 'block' : 'none' }}>
                {activeTab === 2 && (
                  <BillingHistory />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search Dialog */}
      <Dialog open={searchDialogOpen} onClose={() => setSearchDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Search Parking Areas</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Location or Area Name"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            placeholder="e.g., Pune, Mumbai, Delhi..."
            sx={{ mt: 1 }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSearchLocation()
              }
            }}
          />
          <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button onClick={() => setSearchDialogOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSearchLocation}>
              Search
            </Button>
          </Box>
        </DialogContent>
      </Dialog>
      </Box>
    </Box>
  )
}

export default Dashboard
