import React from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
} from '@mui/material'
import { Cancel as CancelIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'

const PaymentCancel = () => {
  const navigate = useNavigate()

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
          <CancelIcon
            sx={{ fontSize: 80, color: 'error.main', mb: 2 }}
          />
          <Typography variant="h4" gutterBottom color="error.main">
            Payment Cancelled
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Your payment was cancelled. No charges have been made to your account.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            You can try booking again or explore other available parking spots.
          </Typography>

          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/dashboard')}
            sx={{ mr: 2 }}
          >
            Back to Dashboard
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/')}
          >
            Home
          </Button>
        </CardContent>
      </Card>
    </Box>
  )
}

export default PaymentCancel
