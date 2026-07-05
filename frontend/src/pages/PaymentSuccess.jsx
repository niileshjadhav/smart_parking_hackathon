import React, { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material'
import { CheckCircle as SuccessIcon } from '@mui/icons-material'
import { useNavigate, useSearchParams } from 'react-router-dom'
import api from '../services/api'

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const sessionId = searchParams.get('session_id')
    if (sessionId) {
      finalizeBooking(sessionId)
    } else {
      setError('No session ID found')
      setLoading(false)
    }
  }, [searchParams])

  const finalizeBooking = async (sessionId) => {
    try {
      const response = await api.post('/payment/success', { sessionId })
      setBooking(response.data.booking)
    } catch (error) {
      console.error('Error finalizing booking:', error)
      setError('Failed to process payment. Please contact support.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '60vh',
        p: 3,
      }}
    >
      <Card sx={{ maxWidth: 500, width: '100%' }}>
        <CardContent sx={{ textAlign: 'center', p: 4 }}>
          {error ? (
            <>
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
              <Button
                variant="contained"
                onClick={() => navigate('/dashboard')}
              >
                Back to Dashboard
              </Button>
            </>
          ) : (
            <>
              <SuccessIcon
                sx={{ fontSize: 80, color: 'success.main', mb: 2 }}
              />
              <Typography variant="h4" gutterBottom color="success.main">
                Payment Successful!
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Your parking spot has been booked successfully.
              </Typography>

              {booking && (
                <Box sx={{ mb: 3, textAlign: 'left' }}>
                  <Typography variant="h6" gutterBottom>
                    Booking Details:
                  </Typography>
                  <Typography variant="body2">
                    <strong>Spot:</strong> {booking.spot?.name}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Location:</strong> {booking.spot?.location}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Duration:</strong> {booking.duration} hours
                  </Typography>
                  <Typography variant="body2">
                    <strong>Total Paid:</strong> ${booking.totalAmount}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Booking ID:</strong> {booking._id}
                  </Typography>
                </Box>
              )}

              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/dashboard?tab=1')} // Redirect to Active Bookings tab
                sx={{ mr: 2 }}
              >
                View Active Bookings
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => window.print()}
              >
                Print Receipt
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}

export default PaymentSuccess
