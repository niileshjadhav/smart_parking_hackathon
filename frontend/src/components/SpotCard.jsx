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
} from '@mui/material'
import {
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material'
import api from '../services/api'

const SpotCard = ({ spot, onBookingUpdate }) => {
  const [openDialog, setOpenDialog] = useState(false)
  const [duration, setDuration] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'success'
      case 'occupied': return 'error'
      case 'reserved': return 'warning'
      default: return 'default'
    }
  }

  const handleBookSpot = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.post('/payment/create-checkout-session', {
        spotId: spot._id,
        duration: parseInt(duration),
      })

      // Redirect to Stripe Checkout
      window.location.href = response.data.url
    } catch (error) {
      console.error('Error creating checkout session:', error)
      setError('Failed to initiate payment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const totalPrice = (spot.price * duration).toFixed(2)

  return (
    <>
      <Card 
        sx={{ 
          height: '100%',
          opacity: spot.status === 'available' ? 1 : 0.7,
          background: spot.status === 'available'
            ? 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)'
            : 'linear-gradient(135deg, rgba(148, 163, 184, 0.2) 0%, rgba(148, 163, 184, 0.1) 100%)',
          backdropFilter: 'blur(15px)',
          borderRadius: '20px',
          border: spot.status === 'available' 
            ? '1px solid rgba(16, 185, 129, 0.3)'
            : '1px solid rgba(148, 163, 184, 0.3)',
          boxShadow: spot.status === 'available'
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
            background: spot.status === 'available'
              ? 'linear-gradient(90deg, #10b981 0%, #22c55e 100%)'
              : 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)',
          },
          '&:hover': {
            transform: spot.status === 'available' ? 'translateY(-6px) scale(1.02)' : 'none',
            boxShadow: spot.status === 'available'
              ? '0 25px 50px rgba(0,0,0,0.15)'
              : '0 8px 20px rgba(0,0,0,0.05)',
          },
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Typography variant="h6" component="h3" gutterBottom>
              {spot.name}
            </Typography>
            <Chip
              label={spot.status}
              color={getStatusColor(spot.status)}
              size="small"
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <LocationIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              {spot.location}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <MoneyIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
            <Typography variant="body2" color="text.secondary">
              ${spot.price}/hour
            </Typography>
          </Box>

          {spot.distance && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="body2" color="primary">
                📍 {spot.distance.toFixed(2)} km away
              </Typography>
            </Box>
          )}

          <Box sx={{ mt: 2 }}>
            {spot.status === 'available' ? (
              <Button
                variant="contained"
                fullWidth
                onClick={() => setOpenDialog(true)}
                sx={{ borderRadius: 2 }}
              >
                Book Now
              </Button>
            ) : (
              <Button
                variant="outlined"
                fullWidth
                disabled
                sx={{ borderRadius: 2 }}
              >
                {spot.status === 'occupied' ? 'Occupied' : 'Reserved'}
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* Booking Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Book Parking Spot</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Typography variant="h6" gutterBottom>
            {spot.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {spot.location}
          </Typography>

          <TextField
            fullWidth
            type="number"
            label="Duration (hours)"
            value={duration}
            onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))}
            inputProps={{ min: 1, max: 24 }}
            sx={{ mb: 2 }}
          />

          <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Rate per hour:</Typography>
              <Typography variant="body2">${spot.price}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">Duration:</Typography>
              <Typography variant="body2">{duration} hours</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider', pt: 1 }}>
              <Typography variant="h6">Total:</Typography>
              <Typography variant="h6" color="primary">${totalPrice}</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleBookSpot}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <TimeIcon /> : <MoneyIcon />}
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default SpotCard
