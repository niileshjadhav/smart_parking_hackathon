import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material'
import {
  CheckCircle,
  DirectionsCar,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import AreaSelection from './AreaSelection'
import SpaceSelection from './SpaceSelection'

const ParkingSlots = () => {
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState('area') // 'area' or 'space'
  const [selectedArea, setSelectedArea] = useState(null)
  const [selectedVehicleType, setSelectedVehicleType] = useState(null)
  const [successDialog, setSuccessDialog] = useState(false)
  const [lastBooking, setLastBooking] = useState(null)

  const handleAreaSelect = (area, vehicleType) => {
    setSelectedArea(area)
    setSelectedVehicleType(vehicleType)
    setCurrentStep('space')
  }

  const handleBackToAreas = () => {
    setCurrentStep('area')
    setSelectedArea(null)
    setSelectedVehicleType(null)
  }

  const handleBookingComplete = (booking) => {
    setLastBooking(booking)
    setSuccessDialog(true)
    // Reset to area selection after successful booking
    setTimeout(() => {
      setCurrentStep('area')
      setSelectedArea(null)
      setSelectedVehicleType(null)
    }, 2000)
  }

  const handleCloseSuccessDialog = () => {
    setSuccessDialog(false)
    setLastBooking(null)
  }

  return (
    <Box sx={{ minHeight: '70vh' }}>
      {/* Render based on current step */}
      {currentStep === 'area' && (
        <AreaSelection onAreaSelect={handleAreaSelect} />
      )}
      
      {currentStep === 'space' && selectedArea && (
        <SpaceSelection
          selectedArea={selectedArea}
          vehicleType={selectedVehicleType}
          onBack={handleBackToAreas}
          onBookingComplete={handleBookingComplete}
        />
      )}

      {/* Success Dialog */}
      <Dialog 
        open={successDialog} 
        onClose={handleCloseSuccessDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center', color: 'success.main' }}>
          <CheckCircle sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h5">
            Booking Confirmed!
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ textAlign: 'center' }}>
          {lastBooking && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Booking ID: {lastBooking.id}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                Your parking space has been successfully booked
              </Typography>
              
              <Alert severity="success" sx={{ mt: 2, textAlign: 'left' }}>
                <Typography variant="subtitle2" gutterBottom>
                  Booking Details:
                </Typography>
                <Typography variant="body2">
                  <strong>Area:</strong> {selectedArea?.name}
                </Typography>
                <Typography variant="body2">
                  <strong>Space:</strong> {lastBooking.spaceId?.split('-').slice(-1)[0]}
                </Typography>
                <Typography variant="body2">
                  <strong>Vehicle Type:</strong> {lastBooking.vehicleType}
                </Typography>
                <Typography variant="body2">
                  <strong>Duration:</strong> {((lastBooking.endTime - lastBooking.startTime) / (1000 * 60 * 60)).toFixed(1)} hours
                </Typography>
                <Typography variant="body2">
                  <strong>Total Cost:</strong> ₹{lastBooking.totalCost}
                </Typography>
              </Alert>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
          <Button 
            variant="contained" 
            onClick={handleCloseSuccessDialog}
            startIcon={<DirectionsCar />}
          >
            Book Another Space
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ParkingSlots
