import React, { useState } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
} from '@mui/material'
import {
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  AccessTime as TimeIcon,
  DirectionsCar as CarIcon,
  TwoWheeler as BikeIcon,
} from '@mui/icons-material'
import api from '../services/api'
import { parkingAPI } from '../services/parkingService'
import { useAuth } from '../context/AuthContext'

const AreaCard = ({ area, onBookingUpdate }) => {
  const { user } = useAuth()
  const [openDialog, setOpenDialog] = useState(false)
  const [duration, setDuration] = useState(1)
  const [vehicleType, setVehicleType] = useState('2W')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getStatusColor = () => {
    if (area.availableSpaces === 0) return 'error'
    if (area.availableSpaces < 5) return 'warning'
    return 'success'
  }

  const getStatusText = () => {
    if (area.availableSpaces === 0) return 'Full'
    if (area.availableSpaces < 5) return 'Limited'
    return 'Available'
  }

  const handleBookArea = async () => {
    if (!user) {
      setError('Please log in to book a parking space')
      return
    }

    if (!vehicleNumber.trim()) {
      setError('Please enter your vehicle number')
      return
    }

    setLoading(true)
    setError('')

    try {
      const bookingData = {
        areaId: area.id || area._id,
        vehicleType,
        vehicleNumber: vehicleNumber.trim(),
        duration: parseInt(duration),
      }

      const response = await parkingAPI.bookSpot(bookingData)

      if (response.paymentUrl) {
        // Redirect to payment
        window.location.href = response.paymentUrl
      } else {
        // Booking created successfully
        setOpenDialog(false)
        if (onBookingUpdate) {
          onBookingUpdate(true) // Pass true to indicate a booking was created
        }
        // Show success message
        // TODO: Replace with proper notification system
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || 'Failed to create booking. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const totalPrice = (area.pricePerHour?.[vehicleType] || 0) * duration
  const isAvailable = area.availableSpaces > 0

  return (
    <>
      <Card 
        sx={{ 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          opacity: isAvailable ? 1 : 0.7,
          background: isAvailable 
            ? 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)'
            : 'linear-gradient(135deg, rgba(148, 163, 184, 0.2) 0%, rgba(148, 163, 184, 0.1) 100%)',
          backdropFilter: 'blur(15px)',
          borderRadius: '20px',
          border: isAvailable 
            ? '1px solid rgba(16, 185, 129, 0.3)'
            : '1px solid rgba(148, 163, 184, 0.3)',
          boxShadow: isAvailable 
            ? '0 15px 35px rgba(0,0,0,0.1)'
            : '0 8px 20px rgba(0,0,0,0.05)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: isAvailable 
              ? 'linear-gradient(90deg, #10b981 0%, #22c55e 100%)'
              : 'linear-gradient(90deg, #94a3b8 0%, #cbd5e1 100%)',
          },
          '&:hover': {
            transform: isAvailable ? 'translateY(-6px) scale(1.02)' : 'none',
            boxShadow: isAvailable 
              ? '0 25px 50px rgba(0,0,0,0.15)'
              : '0 8px 20px rgba(0,0,0,0.05)',
            '&::before': {
              background: isAvailable 
                ? 'linear-gradient(90deg, #059669 0%, #16a34a 100%)'
                : 'linear-gradient(90deg, #94a3b8 0%, #cbd5e1 100%)',
            }
          },
          maxWidth: '100%',
        }}
      >
        <CardContent sx={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden',
          p: 2,
          '&:last-child': { pb: 2 }
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" component="h3" gutterBottom sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '70%',
              fontSize: '1.1rem',
              fontWeight: 600,
              lineHeight: 1.2,
              mb: 0
            }}>
              {area.name}
            </Typography>
            <Chip
              label={getStatusText()}
              color={getStatusColor()}
              size="small"
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <LocationIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1, flexShrink: 0 }} />
            <Typography variant="body2" color="text.secondary" sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {area.location}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Available: {area.availableSpaces}/{area.totalSpaces} spaces
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <BikeIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              2W: ₹{area.pricePerHour?.['2W'] || 0}/hr
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <CarIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              4W: ₹{area.pricePerHour?.['4W'] || 0}/hr
            </Typography>
          </Box>

          {area.distance && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="body2" color="primary">
                📍 {area.distance.toFixed(2)} km away
              </Typography>
            </Box>
          )}

          {area.amenities && area.amenities.length > 0 && (
            <Box sx={{ mb: 2, flexGrow: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Amenities:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {area.amenities.slice(0, 3).map((amenity, index) => (
                  <Chip
                    key={index}
                    label={amenity}
                    size="small"
                    variant="outlined"
                    sx={{ 
                      fontSize: '0.7rem',
                      height: '20px',
                      '& .MuiChip-label': {
                        px: 1
                      }
                    }}
                  />
                ))}
                {area.amenities.length > 3 && (
                  <Chip
                    label={`+${area.amenities.length - 3} more`}
                    size="small"
                    variant="outlined"
                    sx={{ 
                      fontSize: '0.7rem',
                      height: '20px',
                      '& .MuiChip-label': {
                        px: 1
                      }
                    }}
                  />
                )}
              </Box>
            </Box>
          )}

          <Box sx={{ mt: 'auto' }}>
            {isAvailable ? (
              <Button
                variant="contained"
                fullWidth
                onClick={() => {
                  if (!user) {
                    setError('Please log in to book a parking space')
                    return
                  }
                  setOpenDialog(true)
                }}
                sx={{ borderRadius: 2 }}
              >
                Book Space
              </Button>
            ) : (
              <Button
                variant="outlined"
                fullWidth
                disabled
                sx={{ borderRadius: 2 }}
              >
                No Spaces Available
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Booking Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Book Parking Space</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Typography variant="h6" gutterBottom>
            {area.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {area.location}
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Vehicle Type</InputLabel>
                <Select
                  value={vehicleType}
                  label="Vehicle Type"
                  onChange={(e) => setVehicleType(e.target.value)}
                >
                  <MenuItem value="2W">Two Wheeler (₹{area.pricePerHour?.['2W'] || 0}/hr)</MenuItem>
                  <MenuItem value="4W">Four Wheeler (₹{area.pricePerHour?.['4W'] || 0}/hr)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Duration (hours)"
                value={duration}
                onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
                inputProps={{ min: 1, max: 24 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Vehicle Number"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="e.g., MH12AB1234"
                required
              />
            </Grid>
          </Grid>

          <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1, mt: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Rate per hour ({vehicleType}):</Typography>
              <Typography variant="body2">₹{area.pricePerHour?.[vehicleType] || 0}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Duration:</Typography>
              <Typography variant="body2">{duration} hours</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider', pt: 1 }}>
              <Typography variant="h6">Total:</Typography>
              <Typography variant="h6" color="primary">₹{totalPrice.toFixed(2)}</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleBookArea}
            variant="contained"
            disabled={loading || !vehicleNumber.trim()}
            startIcon={loading ? <TimeIcon /> : <MoneyIcon />}
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default AreaCard
