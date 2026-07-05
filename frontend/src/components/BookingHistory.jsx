import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
} from '@mui/material'
import {
  History,
  DirectionsCar,
  Cancel,
  CheckCircle,
  AccessTime,
  Visibility,
  Close,
  TwoWheeler,
  Refresh,
  GetApp,
  PictureAsPdf,
  TableChart,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { parkingAPI } from '../services/parkingService'
import { exportBookingHistoryToCSV, exportBookingHistoryToPDF } from '../utils/exportUtils'

const BookingHistory = () => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [detailDialog, setDetailDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Pagination state
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(5)

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  // Calculate paginated bookings
  const paginatedBookings = React.useMemo(() => {
    const bookingsArray = Array.isArray(bookings) ? bookings : []
    return bookingsArray.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  }, [bookings, page, rowsPerPage])

  // Helper function to truncate IDs
  const truncateId = (id, maxLength = 8) => {
    if (!id) return 'N/A'
    if (id.length <= maxLength) return id
    return id.substring(0, maxLength) + '...'
  }

  useEffect(() => {
    loadBookings()
  }, [user])

  const loadBookings = async () => {
    if (!user) {
      setBookings([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')
      
      // Fetch bookings from backend API
      const userBookings = await parkingAPI.getUserBookings()
      
      // Sort by most recent first
      const sortedBookings = userBookings.sort((a, b) => 
        new Date(b.startTime) - new Date(a.startTime)
      )
      
      setBookings(sortedBookings)
    } catch (error) {
      console.error('❌ Failed to fetch bookings:', error)
      setError(`Failed to load bookings: ${error.message}`)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'info'
      case 'parked':
        return 'success'
      case 'payment_pending':
        return 'warning'
      case 'completed':
        return 'primary'
      case 'cancelled':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <AccessTime />
      case 'parked':
        return <DirectionsCar />
      case 'payment_pending':
        return <History />
      case 'completed':
        return <CheckCircle />
      case 'cancelled':
        return <Cancel />
      default:
        return <History />
    }
  }

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking)
    setDetailDialog(true)
  }

  const handleCancelBooking = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    
    try {
      setLoading(true)
      
      await parkingAPI.cancelBooking(booking._id || booking.id)
      
      // Refresh bookings list
      await loadBookings()
      
      if (detailDialog) {
        setDetailDialog(false)
      }
      
      // TODO: Add proper notification system
    } catch (error) {
      console.error('❌ Failed to cancel booking:', error)
      // TODO: Add proper error notification system
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (start, end) => {
    const startTime = new Date(start)
    const endTime = new Date(end)
    const diffInHours = Math.abs(endTime - startTime) / (1000 * 60 * 60)
    return diffInHours.toFixed(1)
  }

  const handleExportCSV = () => {
    const success = exportBookingHistoryToCSV(bookings, 'booking_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ CSV export successful')
    } else {
      // You can add an error notification here
      console.error('❌ CSV export failed')
    }
  }

  const handleExportPDF = () => {
    const bookingStats = {
      active: activeBookings.length,
      completed: completedBookings.length,
      cancelled: cancelledBookings.length
    }
    const success = exportBookingHistoryToPDF(bookings, bookingStats, 'booking_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ PDF export successful')
    } else {
      // You can add an error notification here
      console.error('❌ PDF export failed')
    }
  }

  const activeBookings = bookings.filter(booking => ['active', 'parked', 'payment_pending'].includes(booking.status))
  const completedBookings = bookings.filter(booking => booking.status === 'completed')
  const cancelledBookings = bookings.filter(booking => booking.status === 'cancelled')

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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <History />
          Booking History
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={handleExportCSV}
            disabled={loading || bookings.length === 0}
            startIcon={<TableChart />}
            size="small"
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            onClick={handleExportPDF}
            disabled={loading || bookings.length === 0}
            startIcon={<PictureAsPdf />}
            size="small"
          >
            Export PDF
          </Button>
          <Button
            variant="outlined"
            onClick={loadBookings}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <Refresh />}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {/* Loading State */}
      {loading && !bookings.length && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading booking history...
          </Typography>
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Content - only show when not loading or has data */}
      {(!loading || bookings.length > 0) && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <AccessTime sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h4" color="success.main">
                    {activeBookings.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active/Ongoing
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <CheckCircle sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4" color="primary.main">
                    {completedBookings.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Cancel sx={{ fontSize: 40, color: 'error.main', mb: 1 }} />
                  <Typography variant="h4" color="error.main">
                    {cancelledBookings.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cancelled
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

      {/* Bookings Table */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              All Bookings
            </Typography>
            {bookings.length > 0 && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleExportCSV}
                  startIcon={<TableChart />}
                  size="small"
                >
                  Export CSV
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleExportPDF}
                  startIcon={<PictureAsPdf />}
                  size="small"
                >
                  Export PDF
                </Button>
              </Box>
            )}
          </Box>
          
          {bookings.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <History sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No bookings found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Start by booking a parking space!
              </Typography>
            </Box>
          ) : (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Booking ID</TableCell>
                    <TableCell>Area</TableCell>
                    <TableCell>Space</TableCell>
                    <TableCell>Vehicle</TableCell>
                    <TableCell>Date & Time</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Cost</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedBookings.map((booking) => (
                    <TableRow key={booking._id || booking.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold" title={booking._id || booking.id}>
                          {truncateId(booking._id || booking.id)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {booking.areaId?.name || booking.areaName || 'Unknown Area'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {booking.vehicleType === '2W' ? <TwoWheeler /> : <DirectionsCar />}
                          <Typography variant="body2">
                            {booking.spaceId?.number || booking.spaceNumber || booking.spaceId?.split('-').slice(-1)[0]}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {booking.vehicleNumber}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {booking.vehicleType}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {new Date(booking.startTime).toLocaleDateString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(booking.startTime).toLocaleTimeString()}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDuration(booking.startTime, booking.endTime)} hrs
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          ₹{booking.finalCost || booking.totalCost || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={booking.status}
                          color={getStatusColor(booking.status)}
                          icon={getStatusIcon(booking.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <IconButton
                            size="small"
                            onClick={() => handleViewDetails(booking)}
                          >
                            <Visibility />
                          </IconButton>
                          {booking.status === 'active' && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleCancelBooking(booking)}
                              disabled={loading}
                            >
                              <Cancel />
                            </IconButton>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={Array.isArray(bookings) ? bookings.length : 0}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Bookings per page:"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}–${to} of ${count !== -1 ? count : `more than ${to}`} bookings`
                }
              />
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Booking Details Dialog */}
      <Dialog 
        open={detailDialog} 
        onClose={() => setDetailDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Booking Details
          </Typography>
          <IconButton onClick={() => setDetailDialog(false)}>
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent>
          {selectedBooking && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Alert 
                    severity={getStatusColor(selectedBooking.status)} 
                    icon={getStatusIcon(selectedBooking.status)}
                  >
                    <Typography variant="subtitle1">
                      Booking Status: {selectedBooking.status.toUpperCase()}
                    </Typography>
                  </Alert>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom>
                    Parking Information
                  </Typography>
                  <Typography variant="body2">
                    <strong>Booking ID:</strong> {selectedBooking._id || selectedBooking.id}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Area:</strong> {selectedBooking.areaId?.name || selectedBooking.areaName || 'Unknown Area'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Space Number:</strong> {selectedBooking.spaceId?.number || selectedBooking.spaceNumber || selectedBooking.spaceId?.split('-').slice(-1)[0]}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Vehicle Type:</strong> {selectedBooking.vehicleType === '2W' ? 'Two Wheeler' : 'Four Wheeler'}
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                    Vehicle Information
                  </Typography>
                  <Typography variant="body2">
                    <strong>Vehicle Number:</strong> {selectedBooking.vehicleNumber}
                  </Typography>
                  {selectedBooking.contactNumber && (
                    <Typography variant="body2">
                      <strong>Contact Number:</strong> {selectedBooking.contactNumber}
                    </Typography>
                  )}
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
                    Timing & Payment
                  </Typography>
                  <Typography variant="body2">
                    <strong>Start Time:</strong> {new Date(selectedBooking.startTime).toLocaleString()}
                  </Typography>
                  <Typography variant="body2">
                    <strong>End Time:</strong> {new Date(selectedBooking.endTime).toLocaleString()}
                  </Typography>
                  {selectedBooking.actualStartTime && (
                    <Typography variant="body2">
                      <strong>Actual Start:</strong> {new Date(selectedBooking.actualStartTime).toLocaleString()}
                    </Typography>
                  )}
                  {selectedBooking.actualEndTime && (
                    <Typography variant="body2">
                      <strong>Actual End:</strong> {new Date(selectedBooking.actualEndTime).toLocaleString()}
                    </Typography>
                  )}
                  <Typography variant="body2">
                    <strong>Duration:</strong> {formatDuration(
                      selectedBooking.actualStartTime || selectedBooking.startTime, 
                      selectedBooking.actualEndTime || selectedBooking.endTime
                    )} hours
                  </Typography>
                  <Typography variant="body2">
                    <strong>Total Cost:</strong> ₹{selectedBooking.finalCost || selectedBooking.totalCost || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Payment Status:</strong> {selectedBooking.paymentStatus || 'Paid'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          {selectedBooking?.status === 'active' && (
            <Button
              color="error"
              onClick={() => {
                setDetailDialog(false)
                handleCancelBooking(selectedBooking)
              }}
              startIcon={<Cancel />}
            >
              Cancel Booking
            </Button>
          )}
          <Button onClick={() => setDetailDialog(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
        </>
      )}
    </Box>
  )
}

export default BookingHistory