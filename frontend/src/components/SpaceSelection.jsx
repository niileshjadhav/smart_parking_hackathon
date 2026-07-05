import React, { useState, useEffect } from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Alert,
  Paper,
  Divider,
  CircularProgress
} from '@mui/material'
import {
  ArrowBack,
  DirectionsCar,
  TwoWheeler,
  LocalParking,
  AccessTime,
  Close,
  CheckCircle,
  Cancel
} from '@mui/icons-material'
import { parkingAPI } from '../services/parkingService'
import { useAuth } from '../context/AuthContext'

const SpaceSelection = ({ selectedArea, vehicleType, onBack, onBookingComplete }) => {
  const { user } = useAuth()
  const [selectedSpace, setSelectedSpace] = useState(null)
  const [bookingDialog, setBookingDialog] = useState(false)
  const [availableSpaces, setAvailableSpaces] = useState([])
  const [allSpaces, setAllSpaces] = useState([]) // All spaces including occupied
  const [loading, setLoading] = useState(true)
  const [bookingData, setBookingData] = useState({
    vehicleNumber: '',
    duration: 1,
    contactNumber: '',
  })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch available spaces from backend API
  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        setLoading(true)
        setError('')
        
        // Fetch all spaces for the area to show occupied ones too
        const allSpacesData = await parkingAPI.getAllSpacesByArea(selectedArea.id)
        
        // Filter spaces by vehicle type
        const filteredSpaces = allSpacesData.filter(space => space.vehicleType === vehicleType)
        setAllSpaces(filteredSpaces)
        
        // Also get available spaces separately
        const availableSpacesData = await parkingAPI.getAvailableSpots(selectedArea.id, vehicleType)
        setAvailableSpaces(availableSpacesData)
        
      } catch (error) {
        console.error('❌ Failed to fetch spaces:', error)
        setError(`Failed to load parking spaces: ${error.message}`)
        setAllSpaces([])
        setAvailableSpaces([])
      } finally {
        setLoading(false)
      }
    }
    
    if (selectedArea?.id && vehicleType) {
      fetchSpaces()
    }
  }, [selectedArea?.id, vehicleType])
  
  // Group spaces by section for better organization
  const spacesBySection = allSpaces.reduce((acc, space) => {
    const section = space.section
    if (!acc[section]) acc[section] = []
    acc[section].push(space)
    return acc
  }, {})

  const handleSpaceClick = (space) => {
    // Only allow clicking on available spaces
    if (space.status !== 'available') {
      return; // Do nothing for occupied spaces
    }
    setSelectedSpace(space);
    setBookingDialog(true);
    setError('');
  }

  const handleBooking = async () => {
    if (!bookingData.vehicleNumber.trim()) {
      setError('Please enter vehicle number');
      return;
    }
    setBookingLoading(true);
    setError('');
    
    // Pay-after-parking flow - no upfront payment required
    try {
      const bookingPayload = {
        areaId: selectedArea.id,
        spaceId: selectedSpace.id || selectedSpace._id,
        vehicleNumber: bookingData.vehicleNumber,
        vehicleType: vehicleType,
        duration: bookingData.duration,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + bookingData.duration * 60 * 60 * 1000).toISOString(),
        paymentMethod: 'card', // Default payment method, can be changed later
        notes: bookingData.contactNumber ? `Contact: ${bookingData.contactNumber}` : ''
      };
      
      const booking = await parkingAPI.bookSpot(bookingPayload);
      
      setBookingDialog(false);
      onBookingComplete(booking);
    } catch (err) {
      console.error('❌ Booking failed:', err);
      setError('Booking failed: ' + err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const getSpaceStatusColor = (space) => {
    switch (space.status) {
      case 'available':
        return '#4caf50' // green
      case 'occupied':
        return '#f44336' // red
      case 'reserved':
        return '#ff9800' // orange
      default:
        return '#9e9e9e' // grey
    }
  }

  const calculateTotalCost = () => {
    return (selectedSpace?.pricePerHour || 0) * bookingData.duration
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={onBack}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography variant="h5" fontWeight="bold">
            {selectedArea.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Select a {vehicleType === '2W' ? 'Two Wheeler' : 'Four Wheeler'} parking space
          </Typography>
        </Box>
      </Box>

      {/* Area Info Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Area Information
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Location:</strong> {selectedArea.location}
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Rate:</strong> ₹{selectedArea.pricePerHour[vehicleType]}/hour
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                <strong>Available Spaces:</strong> {availableSpaces.length} of {allSpaces.length}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Tags
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Chip 
                  label="Available" 
                  size="small" 
                  sx={{ bgcolor: '#4caf50', color: 'white' }}
                  icon={<CheckCircle />}
                />
                <Chip 
                  label="Occupied" 
                  size="small" 
                  sx={{ bgcolor: '#f44336', color: 'white' }}
                  icon={<Cancel />}
                />
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Parking Spaces */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading available spaces...
          </Typography>
        </Box>
      ) : error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : Object.keys(spacesBySection).length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <LocalParking sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No {vehicleType} spaces available
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please try a different area or vehicle type
          </Typography>
        </Paper>
      ) : (
        Object.entries(spacesBySection).map(([section, spaces]) => (
          <Box key={section} sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LocalParking />
              {section}
            </Typography>
            <Grid container spacing={2}>
              {spaces.map((space) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={space.id}>
                  <Card
                    sx={{
                      height: 120,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      cursor: space.status === 'available' ? 'pointer' : 'not-allowed',
                      bgcolor: getSpaceStatusColor(space),
                      color: 'white',
                      border: '2px solid transparent',
                      opacity: space.status === 'available' ? 1 : 0.8,
                      '&:hover': space.status === 'available' ? {
                        transform: 'scale(1.05)',
                        boxShadow: 4,
                        border: '2px solid #1976d2',
                      } : {},
                      transition: 'all 0.2s ease-in-out',
                    }}
                    onClick={() => handleSpaceClick(space)}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 2 }}>
                      {space.vehicleType === '2W' ? (
                        <TwoWheeler sx={{ fontSize: 30 }} />
                      ) : (
                        <DirectionsCar sx={{ fontSize: 30 }} />
                      )}
                      <Typography variant="h6" fontWeight="bold">
                        {space.number}
                      </Typography>
                      <Typography variant="caption">
                        Floor {space.floor}
                      </Typography>
                      <Typography variant="caption" display="block" fontWeight="bold">
                        ₹{space.pricePerHour}/hr
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        ))
      )}

      {/* Booking Dialog */}
      <Dialog 
        open={bookingDialog} 
        onClose={() => setBookingDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6">
              Book Parking Space {selectedSpace?.number}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {selectedArea.name} - {selectedSpace?.section}
            </Typography>
          </Box>
          <IconButton onClick={() => setBookingDialog(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Alert severity="info" sx={{ mb: 2 }}>
            <strong>Space Details:</strong> {selectedSpace?.section}, Floor {selectedSpace?.floor} | 
            Rate: ₹{selectedSpace?.pricePerHour}/hour
          </Alert>

          <TextField
            fullWidth
            label="Vehicle Number"
            value={bookingData.vehicleNumber}
            onChange={(e) => setBookingData({ ...bookingData, vehicleNumber: e.target.value.toUpperCase() })}
            margin="normal"
            required
            placeholder="e.g., MH12AB1234"
          />

          <TextField
            fullWidth
            label="Contact Number"
            value={bookingData.contactNumber}
            onChange={(e) => setBookingData({ ...bookingData, contactNumber: e.target.value })}
            margin="normal"
            placeholder="e.g., +91 9876543210"
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Duration (Hours)</InputLabel>
            <Select
              value={bookingData.duration}
              label="Duration (Hours)"
              onChange={(e) => setBookingData({ ...bookingData, duration: e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12, 24].map((hours) => (
                <MenuItem key={hours} value={hours}>
                  {hours} {hours === 1 ? 'Hour' : 'Hours'}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
            <Typography variant="h6" gutterBottom>
              Booking Summary
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Rate per hour:</Typography>
              <Typography variant="body2">₹{selectedSpace?.pricePerHour}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Estimated duration:</Typography>
              <Typography variant="body2">{bookingData.duration} {bookingData.duration === 1 ? 'hour' : 'hours'}</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Estimated cost:</Typography>
              <Typography variant="body2" color="text.secondary">₹{calculateTotalCost()}</Typography>
            </Box>
            <Alert severity="info" sx={{ mt: 2, fontSize: '0.875rem' }}>
              💡 <strong>Pay After Parking:</strong> Final charges will be calculated based on actual parking duration. 
              No upfront payment required!
            </Alert>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setBookingDialog(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleBooking}
            variant="contained"
            disabled={bookingLoading || !bookingData.vehicleNumber.trim()}
            startIcon={bookingLoading ? <AccessTime /> : <LocalParking />}
          >
            {bookingLoading ? 'Reserving Slot...' : 'Reserve Parking Slot'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default SpaceSelection
