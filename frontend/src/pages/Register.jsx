import React, { useState } from 'react'
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material'
import { LocationOn as LocationIcon } from '@mui/icons-material'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../services/authService'
import { useAuth } from '../context/AuthContext'

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    latitude: null,
    longitude: null,
    // role removed - users can only register as regular users
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [locationCaptured, setLocationCaptured] = useState(false)
  const [useCurrentLocation, setUseCurrentLocation] = useState(true)
  
  const navigate = useNavigate()
  const { setUser } = useAuth()

  const getCurrentLocation = () => {
    setLocationLoading(true)
    setError('')
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setFormData(prev => ({
            ...prev,
            latitude,
            longitude
          }))
          setLocationCaptured(true)
          setLocationLoading(false)
          
          // Reverse geocoding to get address (optional)
          if (typeof google !== 'undefined' && google.maps) {
            const geocoder = new google.maps.Geocoder()
            const latlng = { lat: latitude, lng: longitude }
            
            geocoder.geocode({ location: latlng }, (results, status) => {
              if (status === 'OK' && results[0]) {
                setFormData(prev => ({
                  ...prev,
                  address: results[0].formatted_address
                }))
              }
            })
          }
        },
        (error) => {
          console.error('Error getting location:', error)
          setError('Unable to get your location. You can proceed without location or enter address manually.')
          setLocationLoading(false)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      )
    } else {
      setError('Geolocation is not supported by this browser')
      setLocationLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    try {
      // Use authService to register with backend API
      const registrationData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        // role: 'user' is set by default in backend
      }
      
      // Add location data if captured
      if (formData.latitude && formData.longitude) {
        registrationData.latitude = formData.latitude
        registrationData.longitude = formData.longitude
        registrationData.address = formData.address
      }
      
      const response = await authService.register(registrationData)
      
      // Store token and user data
      localStorage.setItem('token', response.access_token)
      localStorage.setItem('user', JSON.stringify(response.user))
      
      // Set auth token for future requests
      authService.setAuthToken(response.access_token)
      
      // Update auth context
      setUser(response.user)
      
      // Navigate based on user role
      if (response.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
      
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value })
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh',
        py: 3,
      }}
    >
      <Paper elevation={3} sx={{ p: 4, maxWidth: 500, width: '100%' }}>
        <Typography variant="h4" align="center" gutterBottom>
          Create Account
        </Typography>
        
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
          Join Smart Parking System and find parking spots near you
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Username"
            margin="normal"
            required
            value={formData.username}
            onChange={handleChange('username')}
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            margin="normal"
            required
            value={formData.email}
            onChange={handleChange('email')}
          />

          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="First Name"
              margin="normal"
              value={formData.firstName}
              onChange={handleChange('firstName')}
            />
            <TextField
              fullWidth
              label="Last Name"
              margin="normal"
              value={formData.lastName}
              onChange={handleChange('lastName')}
            />
          </Box>

          <TextField
            fullWidth
            label="Phone Number"
            margin="normal"
            value={formData.phone}
            onChange={handleChange('phone')}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            required
            value={formData.password}
            onChange={handleChange('password')}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            margin="normal"
            required
            value={formData.confirmPassword}
            onChange={handleChange('confirmPassword')}
          />

          {/* Location Section */}
          <Box sx={{ mt: 3, mb: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
            <Typography variant="h6" gutterBottom>
              Location (Optional)
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Allow location access to find parking areas within 5km radius
            </Typography>
            
            <FormControlLabel
              control={
                <Switch
                  checked={useCurrentLocation}
                  onChange={(e) => setUseCurrentLocation(e.target.checked)}
                />
              }
              label="Use current location"
            />

            {useCurrentLocation && (
              <Box sx={{ mt: 2 }}>
                {!locationCaptured ? (
                  <Button
                    variant="outlined"
                    startIcon={locationLoading ? <CircularProgress size={16} /> : <LocationIcon />}
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                    fullWidth
                  >
                    {locationLoading ? 'Getting Location...' : 'Get Current Location'}
                  </Button>
                ) : (
                  <Box>
                    <Chip
                      icon={<LocationIcon />}
                      label="Location captured successfully"
                      color="success"
                      sx={{ mb: 1 }}
                    />
                    <Button
                      size="small"
                      onClick={getCurrentLocation}
                      disabled={locationLoading}
                    >
                      Update Location
                    </Button>
                  </Box>
                )}
              </Box>
            )}

            <TextField
              fullWidth
              label="Address (Manual)"
              margin="normal"
              multiline
              rows={2}
              value={formData.address}
              onChange={handleChange('address')}
              helperText="Enter your address manually if location access is not available"
            />
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </Button>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2">
              Already have an account?{' '}
              <Link to="/login" style={{ textDecoration: 'none' }}>
                <Button variant="text" size="small">
                  Login here
                </Button>
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Box>
  )
}

export default Register
