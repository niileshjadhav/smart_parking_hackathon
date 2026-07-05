import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'
import {
  PlayArrow,
  Stop,
  Payment,
  LocalParking,
  AccessTime,
  AttachMoney,
  DirectionsCar,
  TwoWheeler,
  LocationOn,
  CheckCircle,
  Schedule
} from '@mui/icons-material'
import { parkingAPI } from '../services/parkingService'

const ActiveBookingsManager = ({ onBookingUpdate }) => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [actionDialog, setActionDialog] = useState(false)
  const [actionType, setActionType] = useState('') // 'start', 'end', 'pay'
  const [paymentMethod, setPaymentMethod] = useState('card')

  useEffect(() => {
    fetchActiveBookings()
  }, [])

  const fetchActiveBookings = async () => {
    try {
      setLoading(true)
      setError('')
      const allBookings = await parkingAPI.getUserBookings()
      
      // Filter for active bookings (active, parked, or payment_pending)
      const activeBookings = allBookings.filter(booking => 
        ['active', 'parked', 'payment_pending'].includes(booking.status)
      )
      
      setBookings(activeBookings)
    } catch (error) {
      console.error('Error fetching active bookings:', error)
      setError('Failed to load active bookings: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = (booking, action) => {
    setSelectedBooking(booking)
    setActionType(action)
    setActionDialog(true)
  }

  const confirmAction = async () => {
    if (!selectedBooking || !actionType) return

    setActionLoading(true)
    setError('')

    try {
      let result
      
      switch (actionType) {
        case 'start':
          result = await parkingAPI.startParking(selectedBooking._id)
          break
        case 'end':
          result = await parkingAPI.endParking(selectedBooking._id)
          break
        case 'pay':
          result = await parkingAPI.completePayment(selectedBooking._id, { paymentMethod })
          break
        default:
          throw new Error('Invalid action type')
      }

      // Refresh bookings after successful action
      await fetchActiveBookings()
      
      if (onBookingUpdate) {
        onBookingUpdate()
      }

      setActionDialog(false)
      setSelectedBooking(null)
      setActionType('')
      
    } catch (error) {
      console.error(`❌ Error performing ${actionType}:`, error)
      const errorMessage = error.message || error.response?.data?.message || `Failed to ${actionType} parking`
      setError(`Failed to ${actionType} parking: ${errorMessage}`)
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'primary'
      case 'parked': return 'success'
      case 'payment_pending': return 'warning'
      default: return 'default'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Slot Reserved'
      case 'parked': return 'Currently Parked'
      case 'payment_pending': return 'Payment Pending'
      default: return status
    }
  }

  const formatTime = (timeString) => {
    if (!timeString) return 'Not set'
    return new Date(timeString).toLocaleString()
  }

  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return 'N/A'
    const start = new Date(startTime)
    const end = new Date(endTime)
    const durationMs = end.getTime() - start.getTime()
    const hours = Math.floor(durationMs / (1000 * 60 * 60))
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const getVehicleIcon = (vehicleType) => {
    return vehicleType === '2W' ? <TwoWheeler /> : <DirectionsCar />
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ ml: 2 }}>
          Loading active bookings...
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ 
      p: 3,
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(20px)',
      borderRadius: '24px',
      margin: '16px',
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
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocalParking />
        Active Bookings
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Manage your current parking sessions and payments
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {bookings.length === 0 ? (
        <Alert severity="info">
          No active bookings found. Book a parking slot to get started!
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {bookings.map((booking) => (
            <Grid item xs={12} md={6} lg={4} key={booking._id}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(15px)',
                  borderRadius: '20px',
                  border: `2px solid ${
                    booking.status === 'parked' ? 'rgba(76, 175, 80, 0.3)' : 
                    booking.status === 'payment_pending' ? 'rgba(255, 152, 0, 0.3)' : 'rgba(25, 118, 210, 0.3)'
                  }`,
                  boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: booking.status === 'parked' 
                      ? 'linear-gradient(90deg, #4caf50 0%, #66bb6a 100%)'
                      : booking.status === 'payment_pending' 
                      ? 'linear-gradient(90deg, #ff9800 0%, #ffb74d 100%)'
                      : 'linear-gradient(90deg, #2563EB 0%, #3b82f6 100%)',
                    borderRadius: '20px 20px 0 0',
                  },
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Status and Vehicle Type */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Chip
                      label={getStatusText(booking.status)}
                      color={getStatusColor(booking.status)}
                      icon={
                        booking.status === 'active' ? <Schedule /> :
                        booking.status === 'parked' ? <LocalParking /> :
                        booking.status === 'payment_pending' ? <Payment /> :
                        <CheckCircle />
                      }
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {getVehicleIcon(booking.vehicleType)}
                      <Typography variant="body2" color="text.secondary">
                        {booking.vehicleType}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Area and Space Info */}
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {booking.areaId?.name || 'Unknown Area'}
                  </Typography>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                    <LocationOn fontSize="small" />
                    {booking.areaId?.location || 'Unknown Location'}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Space:</strong> {booking.spaceId?.number || 'Auto-assigned'}
                  </Typography>

                  <Typography variant="body2" sx={{ mb: 2 }}>
                    <strong>Vehicle:</strong> {booking.vehicleNumber}
                  </Typography>

                  {/* Timing Information */}
                  <Divider sx={{ my: 2 }} />
                  
                  <List dense>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="Booking Time"
                        secondary={formatTime(booking.createdAt)}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 'bold' }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                    
                    {booking.actualStartTime && (
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="Parking Started"
                          secondary={formatTime(booking.actualStartTime)}
                          primaryTypographyProps={{ variant: 'body2', fontWeight: 'bold' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    )}
                    
                    {booking.actualEndTime && (
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="Parking Ended"
                          secondary={formatTime(booking.actualEndTime)}
                          primaryTypographyProps={{ variant: 'body2', fontWeight: 'bold' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    )}

                    {booking.actualStartTime && booking.actualEndTime && (
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="Total Duration"
                          secondary={calculateDuration(booking.actualStartTime, booking.actualEndTime)}
                          primaryTypographyProps={{ variant: 'body2', fontWeight: 'bold' }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                      </ListItem>
                    )}
                  </List>

                  {/* Cost Information */}
                  {(booking.finalCost || booking.status === 'payment_pending') && (
                    <>
                      <Divider sx={{ my: 2 }} />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AttachMoney color="primary" />
                        <Typography variant="body1" fontWeight="bold">
                          Final Amount: ₹{booking.finalCost || 'Calculating...'}
                        </Typography>
                      </Box>
                    </>
                  )}
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  {booking.status === 'active' && (
                    <Button
                      fullWidth
                      variant="contained"
                      color="success"
                      startIcon={<PlayArrow />}
                      onClick={() => handleAction(booking, 'start')}
                    >
                      Start Parking
                    </Button>
                  )}
                  
                  {booking.status === 'parked' && (
                    <Button
                      fullWidth
                      variant="contained"
                      color="warning"
                      startIcon={<Stop />}
                      onClick={() => handleAction(booking, 'end')}
                    >
                      End Parking
                    </Button>
                  )}
                  
                  {booking.status === 'payment_pending' && (
                    <Button
                      fullWidth
                      variant="contained"
                      color="primary"
                      startIcon={<Payment />}
                      onClick={() => handleAction(booking, 'pay')}
                    >
                      Pay ₹{booking.finalCost}
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialog} onClose={() => setActionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {actionType === 'start' && 'Start Parking Session'}
          {actionType === 'end' && 'End Parking Session'}
          {actionType === 'pay' && 'Complete Payment'}
        </DialogTitle>
        
        <DialogContent>
          {selectedBooking && (
            <Box sx={{ py: 2 }}>
              <Typography variant="body1" gutterBottom>
                <strong>Area:</strong> {selectedBooking.areaId?.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>Vehicle:</strong> {selectedBooking.vehicleNumber} ({selectedBooking.vehicleType})
              </Typography>
              
              {actionType === 'start' && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Starting your parking session will mark your space as occupied.
                  Charges will be calculated based on actual parking duration.
                </Alert>
              )}
              
              {actionType === 'end' && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  Ending your parking session will calculate final charges based on
                  the actual time parked. Your space will become available for others.
                </Alert>
              )}
              
              {actionType === 'pay' && (
                <>
                  <Typography variant="h6" color="primary" sx={{ mt: 2, mb: 2 }}>
                    Final Amount: ₹{selectedBooking.finalCost}
                  </Typography>
                  
                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      value={paymentMethod}
                      label="Payment Method"
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <MenuItem value="card">Card</MenuItem>
                      <MenuItem value="upi">UPI</MenuItem>
                      <MenuItem value="cash">Cash</MenuItem>
                      <MenuItem value="wallet">Wallet</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <Alert severity="success">
                    Complete payment to finish your parking session.
                  </Alert>
                </>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button 
            onClick={() => setActionDialog(false)}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmAction}
            variant="contained"
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : null}
            color={
              actionType === 'start' ? 'success' :
              actionType === 'end' ? 'warning' :
              actionType === 'pay' ? 'primary' : 'primary'
            }
          >
            {actionLoading ? 'Processing...' : 
             actionType === 'start' ? 'Start Parking' :
             actionType === 'end' ? 'End Parking' :
             actionType === 'pay' ? 'Complete Payment' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ActiveBookingsManager
