import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Alert,
  Tabs,
  Tab,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  CircularProgress,
  TablePagination,
} from '@mui/material'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
)
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalParking as ParkingIcon,
  Analytics as AnalyticsIcon,
  Dashboard as DashboardIcon,
  LocationOn,
  AttachMoney,
  DirectionsCar,
  TwoWheeler,
  Visibility,
  Group,
  BookOnline,
  Cancel,
  CheckCircle,
  AccessTime,
  MyLocation,
  Receipt,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import adminDataService from '../services/adminDataService'
import AdminBillingHistory from '../components/AdminBillingHistory'
import ParkingGrid from '../components/ParkingGrid'
import LocationPicker from '../components/LocationPicker'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState(0)
  const [areas, setAreas] = useState([])
  const [bookings, setBookings] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    totalSpaces: 0,
    totalOccupied: 0,
    totalAvailable: 0,
    totalRevenue: 0,
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0
  })
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedArea, setSelectedArea] = useState(null)
  const [areaDialog, setAreaDialog] = useState(false)
  const [spaceDialog, setSpaceDialog] = useState(false)
  const [bookingDialog, setBookingDialog] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [useMapPicker, setUseMapPicker] = useState(true) // Toggle between map and manual coordinate input
  // Pagination states for bookings
  const [bookingsPage, setBookingsPage] = useState(0)
  const [bookingsRowsPerPage, setBookingsRowsPerPage] = useState(5)
  // Pagination states for users
  const [usersPage, setUsersPage] = useState(0)
  const [usersRowsPerPage, setUsersRowsPerPage] = useState(5)
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
    totalSpaces: 30,
    twoWheelerSpaces: 12,
    fourWheelerSpaces: 18,
    twoWheelerPrice: 5,
    fourWheelerPrice: 10,
    amenities: [],
    latitude: 18.5204,
    longitude: 73.8567,
  })

  // Helper function to truncate IDs
  const truncateId = (id, maxLength = 8) => {
    if (!id) return 'N/A'
    if (id.length <= maxLength) return id
    return id.substring(0, maxLength) + '...'
  }

  // Fetch data from API or fallback to dummy data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')
        
        // Fetch all data in parallel
        const [areasData, bookingsData, usersData, statsData, analyticsData] = await Promise.all([
          adminDataService.getAreas(),
          adminDataService.getBookings(),
          adminDataService.getUsers(),
          adminDataService.getStats(),
          adminDataService.getAnalytics()
        ])
        
        setAreas(areasData)
        // Handle paginated or non-paginated bookings response
        if (bookingsData && typeof bookingsData === 'object' && bookingsData.bookings) {
          // Paginated response
          setBookings(bookingsData.bookings || [])
        } else {
          // Non-paginated response (array)
          setBookings(Array.isArray(bookingsData) ? bookingsData : [])
        }
        setUsers(Array.isArray(usersData) ? usersData : [])
        setStats(statsData)
        setAnalytics(analyticsData)
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        setError('Failed to load dashboard data. Please try again.')
        // Set empty arrays as fallback
        setBookings([])
        setUsers([])
      } finally {
        setLoading(false)
      }
    }
    
    fetchDashboardData()
  }, [])

  // Refresh data function
  const refreshData = async () => {
    try {
      setError('')
      const [areasData, bookingsData, usersData, statsData] = await Promise.all([
        adminDataService.getAreas(),
        adminDataService.getBookings(),
        adminDataService.getUsers(),
        adminDataService.getStats()
      ])
      
      setAreas(areasData)
      // Handle paginated or non-paginated bookings response
      if (bookingsData && typeof bookingsData === 'object' && bookingsData.bookings) {
        // Paginated response
        setBookings(bookingsData.bookings || [])
      } else {
        // Non-paginated response (array)
        setBookings(Array.isArray(bookingsData) ? bookingsData : [])
      }
      setUsers(Array.isArray(usersData) ? usersData : [])
      setStats(statsData)
    } catch (error) {
      console.error('Error refreshing data:', error)
      setError('Failed to refresh data.')
      // Set empty arrays as fallback
      setBookings([])
      setUsers([])
    }
  }

  const loadBookings = () => {
    // Legacy function - now handled by fetchDashboardData
    refreshData()
  }

  const loadUsers = () => {
    // Legacy function - now handled by fetchDashboardData
    refreshData()
  }

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminDataService.deleteUser(userId)
        // Refresh data after deletion
        refreshData()
        // TODO: Add proper notification system
      } catch (error) {
        console.error('Error deleting user:', error)
        // TODO: Add proper error notification system
      }
    }
  }

  const getOverallStats = () => {
    // Return the stats from API or computed from dummy data
    return stats
  }

  const handleAddArea = () => {
    setSelectedArea(null)
    setFormData({
      name: '',
      location: '',
      description: '',
      totalSpaces: 30,
      twoWheelerSpaces: 12,
      fourWheelerSpaces: 18,
      twoWheelerPrice: 5,
      fourWheelerPrice: 10,
      amenities: [],
      latitude: 18.5204,
      longitude: 73.8567,
    })
    setUseMapPicker(true) // Default to map picker for new areas
    setAreaDialog(true)
  }

  const handleEditArea = (area) => {
    setSelectedArea(area)
    setFormData({
      name: area.name,
      location: area.location,
      description: area.description,
      totalSpaces: area.totalSpaces,
      twoWheelerPrice: area.pricePerHour['2W'],
      fourWheelerPrice: area.pricePerHour['4W'],
      amenities: area.amenities,
      latitude: area.coordinates?.lat || 18.5204,
      longitude: area.coordinates?.lng || 73.8567,
    })
    setUseMapPicker(true) // Default to map picker for editing areas too
    setAreaDialog(true)
  }

  const handleDeleteArea = async (areaId) => {
    if (!window.confirm('Are you sure you want to delete this parking area?')) return
    
    try {
      setLoading(true)
      await adminDataService.deleteArea(areaId)
      // TODO: Add proper notification system
      await refreshData() // Refresh the data after deletion
    } catch (error) {
      console.error('Error deleting area:', error)
      setError('Failed to delete parking area.')
    } finally {
      setLoading(false)
    }
  }

  const handleLocationSelect = (coordinates) => {
    setFormData(prev => ({
      ...prev,
      latitude: coordinates.lat,
      longitude: coordinates.lng
    }))
  }

  const handleSaveArea = async () => {
    if (!formData.name || !formData.location || !formData.latitude || !formData.longitude) {
      setError('Please fill in all required fields including coordinates')
      return
    }
    if ((parseInt(formData.twoWheelerSpaces) + parseInt(formData.fourWheelerSpaces)) !== parseInt(formData.totalSpaces)) {
      setError('Sum of 2W and 4W spaces must equal total spaces')
      return
    }
    const areaData = {
      name: formData.name,
      location: formData.location,
      description: formData.description,
      totalSpaces: parseInt(formData.totalSpaces),
      twoWheelerSpaces: parseInt(formData.twoWheelerSpaces),
      fourWheelerSpaces: parseInt(formData.fourWheelerSpaces),
      availableSpaces: parseInt(formData.totalSpaces), // Initially all spaces are available
      coordinates: {
        lat: parseFloat(formData.latitude),
        lng: parseFloat(formData.longitude)
      },
      pricePerHour: {
        '2W': parseFloat(formData.twoWheelerPrice),
        '4W': parseFloat(formData.fourWheelerPrice)
      },
      amenities: ['Security', 'CCTV', 'Lighting'], // Default amenities
      isActive: true
    }
    try {
      setLoading(true)
      let savedArea
      if (selectedArea) {
        savedArea = await adminDataService.updateArea(selectedArea.id, areaData)
        // TODO: Add proper notification system
      } else {
        savedArea = await adminDataService.createArea(areaData)
        // TODO: Add proper notification system
        // Generate parking spaces for new area
        if (savedArea && savedArea._id) {
          await generateParkingSpaces(savedArea._id, parseInt(formData.twoWheelerSpaces), parseInt(formData.fourWheelerSpaces))
        }
      }
      setAreaDialog(false)
      setFormData({
        name: '',
        location: '',
        description: '',
        totalSpaces: 30,
        twoWheelerSpaces: 12,
        fourWheelerSpaces: 18,
        twoWheelerPrice: 5,
        fourWheelerPrice: 10,
        amenities: [],
        latitude: 18.5204,
        longitude: 73.8567,
      })
      await refreshData() // Refresh the data after save
    } catch (error) {
      console.error('Error saving area:', error)
      setError('Failed to save parking area.')
    } finally {
      setLoading(false)
    }
  }

  const generateParkingSpaces = async (areaId, twoWheelerSpaces, fourWheelerSpaces) => {
    try {
      const spaces = []
      // Generate 2-wheeler spaces
      for (let i = 1; i <= twoWheelerSpaces; i++) {
        spaces.push({
          number: `2W-${i.toString().padStart(3, '0')}`,
          vehicleType: '2W',
          status: 'available',
          section: `Section ${Math.ceil(i / 10)}`,
          floor: Math.ceil(i / 20),
          pricePerHour: parseFloat(formData.twoWheelerPrice)
        })
      }
      // Generate 4-wheeler spaces
      for (let i = 1; i <= fourWheelerSpaces; i++) {
        spaces.push({
          number: `4W-${i.toString().padStart(3, '0')}`,
          vehicleType: '4W',
          status: 'available',
          section: `Section ${Math.ceil(i / 8)}`,
          floor: Math.ceil(i / 16),
          pricePerHour: parseFloat(formData.fourWheelerPrice)
        })
      }
      // Create spaces via API
      for (const space of spaces) {
        await adminDataService.createSpace(areaId, space)
      }
    } catch (error) {
      console.error('Error generating parking spaces:', error)
      // Don't throw error here to avoid blocking area creation
    }
  }

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking)
    setBookingDialog(true)
  }

  const handleCancelBooking = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return
    
    try {
      setLoading(true)
      await adminDataService.cancelBooking(booking.id)
      // TODO: Add proper notification system
      await refreshData() // Refresh the data after cancellation
    } catch (error) {
      console.error('Error cancelling booking:', error)
      setError('Failed to cancel booking.')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success'
      case 'completed': return 'primary'
      case 'cancelled': return 'error'
      default: return 'default'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <AccessTime />
      case 'completed': return <CheckCircle />
      case 'cancelled': return <Cancel />
      default: return <BookOnline />
    }
  }

  // Pagination handlers for bookings
  const handleBookingsChangePage = (event, newPage) => {
    setBookingsPage(newPage)
  }

  const handleBookingsChangeRowsPerPage = (event) => {
    setBookingsRowsPerPage(parseInt(event.target.value, 10))
    setBookingsPage(0)
  }

  // Pagination handlers for users
  const handleUsersChangePage = (event, newPage) => {
    setUsersPage(newPage)
  }

  const handleUsersChangeRowsPerPage = (event) => {
    setUsersRowsPerPage(parseInt(event.target.value, 10))
    setUsersPage(0)
  }

  // Get paginated data
  const paginatedBookings = Array.isArray(bookings) ? bookings.slice(
    bookingsPage * bookingsRowsPerPage,
    bookingsPage * bookingsRowsPerPage + bookingsRowsPerPage
  ) : []

  const paginatedUsers = Array.isArray(users) ? users.slice(
    usersPage * usersRowsPerPage,
    usersPage * usersRowsPerPage + usersRowsPerPage
  ) : []

  // Show loading spinner while fetching data
  if (loading && !areas.length && !bookings.length && !users.length) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ ml: 2 }}>
          Loading dashboard data...
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DashboardIcon />
          Admin Dashboard
        </Typography>
        <Button
          variant="outlined"
          onClick={refreshData}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : null}
        >
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Overview Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.05))',
            backdropFilter: 'blur(15px)',
            borderRadius: '20px',
            border: '1px solid rgba(37, 99, 235, 0.2)',
            boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
            }
          }}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <ParkingIcon sx={{ fontSize: 48, color: '#2563EB', mb: 2, filter: 'drop-shadow(0 2px 4px rgba(37, 99, 235, 0.3))' }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 800,
                background: 'linear-gradient(135deg, #2563EB, #3b82f6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}>
                {stats.totalSpaces}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Total Spaces
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(34, 197, 94, 0.05))',
            backdropFilter: 'blur(15px)',
            borderRadius: '20px',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
            }
          }}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <BookOnline sx={{ fontSize: 48, color: '#10b981', mb: 2, filter: 'drop-shadow(0 2px 4px rgba(16, 185, 129, 0.3))' }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 800,
                background: 'linear-gradient(135deg, #10b981, #22c55e)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}>
                {stats.activeBookings}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Active Bookings
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.05))',
            backdropFilter: 'blur(15px)',
            borderRadius: '20px',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
            }
          }}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <AttachMoney sx={{ fontSize: 48, color: '#f59e0b', mb: 2, filter: 'drop-shadow(0 2px 4px rgba(245, 158, 11, 0.3))' }} />
              <Typography variant="h3" sx={{ 
                fontWeight: 800,
                background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}>
                ₹{stats.totalRevenue}
              </Typography>
              <Typography variant="body1" color="text.secondary" fontWeight={600}>
                Total Revenue
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Group sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {stats.totalUsers}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Users
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} variant="fullWidth">
          <Tab label="Parking Areas" />
          <Tab label="Parking Grid" />
          <Tab label="Bookings Management" />
          <Tab label="User Management" />
          <Tab label="Analytics" />
          <Tab label="Billing History" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && (
        <Box>
          {/* Parking Areas Management */}
          <Box sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddArea}
            >
              Add Parking Area
            </Button>
          </Box>

          <Grid container spacing={3}>
            {areas.map((area) => (
              <Grid item xs={12} md={6} lg={4} key={area.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6" fontWeight="bold">
                        {area.name}
                      </Typography>
                      <Box>
                        <IconButton size="small" onClick={() => handleEditArea(area)}>
                          <EditIcon />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteArea(area.id)}>
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <LocationOn fontSize="small" />
                      {area.location}
                      {area.coordinates && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                          <Chip 
                            label={`${area.coordinates.lat.toFixed(4)}, ${area.coordinates.lng.toFixed(4)}`} 
                            size="small" 
                            variant="outlined"
                          />
                          <Button
                            size="small"
                            href={`https://maps.google.com/?q=${area.coordinates.lat},${area.coordinates.lng}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ fontSize: '0.7rem', minWidth: 'auto', p: 0.5 }}
                          >
                            View Map
                          </Button>
                        </Box>
                      )}
                    </Typography>
                    
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {area.description}
                    </Typography>

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={6}>
                        <Typography variant="h5" color="primary">
                          {area.totalSpaces}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Total Spaces
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="h5" color="success.main">
                          {area.availableSpaces}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Available
                        </Typography>
                      </Grid>
                    </Grid>

                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                      <Chip 
                        icon={<TwoWheeler />}
                        label={`2W: ₹${area.pricePerHour['2W']}/hr`} 
                        size="small" 
                        variant="outlined" 
                      />
                      <Chip 
                        icon={<DirectionsCar />}
                        label={`4W: ₹${area.pricePerHour['4W']}/hr`} 
                        size="small" 
                        variant="outlined" 
                      />
                    </Box>

                    <Typography variant="caption" color="text.secondary">
                      Amenities: {area.amenities.slice(0, 2).join(', ')}
                      {area.amenities.length > 2 && ` +${area.amenities.length - 2} more`}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {activeTab === 1 && (
        <ParkingGrid />
      )}

      {activeTab === 2 && (
        <Box>
          {/* Bookings Management */}
          <Typography variant="h6" gutterBottom>
            All Bookings ({Array.isArray(bookings) ? bookings.length : 0})
          </Typography>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Booking ID</TableCell>
                  <TableCell>User</TableCell>
                  <TableCell>Area</TableCell>
                  <TableCell>Space</TableCell>
                  <TableCell>Vehicle</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Duration</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold" title={booking.id}>
                        {truncateId(booking.id)}
                      </Typography>
                    </TableCell>
                    <TableCell title={booking.userId}>
                      {truncateId(booking.userId)}
                    </TableCell>
                    <TableCell>{booking.areaName || 'Unknown'}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {booking.vehicleType === '2W' ? <TwoWheeler /> : <DirectionsCar />}
                        {booking.spaceNumber || booking.spaceId?.split('-').slice(-1)[0]}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{booking.vehicleNumber}</Typography>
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
                      {((new Date(booking.endTime) - new Date(booking.startTime)) / (1000 * 60 * 60)).toFixed(1)} hrs
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        ₹{booking.totalCost}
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
                      <IconButton size="small" onClick={() => handleViewBooking(booking)}>
                        <Visibility />
                      </IconButton>
                      {booking.status === 'active' && (
                        <IconButton size="small" color="error" onClick={() => handleCancelBooking(booking)}>
                          <Cancel />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={Array.isArray(bookings) ? bookings.length : 0}
              rowsPerPage={bookingsRowsPerPage}
              page={bookingsPage}
              onPageChange={handleBookingsChangePage}
              onRowsPerPageChange={handleBookingsChangeRowsPerPage}
              labelRowsPerPage="Bookings per page:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} of ${count !== -1 ? count : `more than ${to}`} bookings`
              }
            />
          </TableContainer>
        </Box>
      )}

      {activeTab === 3 && (
        <Box>
          {/* User Management */}
          <Typography variant="h6" gutterBottom>
            Registered Users ({Array.isArray(users) ? users.length : 0})
          </Typography>
          
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User ID</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Join Date</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedUsers.map((user) => (
                  <TableRow key={user._id || user.id}>
                    <TableCell title={user._id || user.id}>
                      {truncateId(user._id || user.id)}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {user.username.charAt(0).toUpperCase()}
                        </Avatar>
                        {user.username}
                      </Box>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={user.role === 'admin' ? 'secondary' : 'primary'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(user.createdAt || user.joinDate || Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <IconButton 
                        size="small"
                        disabled={user.role === 'admin'}
                        title={user.role === 'admin' ? 'Admin users cannot be edited' : 'Edit user'}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        disabled={user.role === 'admin'}
                        title={user.role === 'admin' ? 'Admin users cannot be deleted' : 'Delete user'}
                        onClick={() => user.role !== 'admin' && handleDeleteUser(user._id || user.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={Array.isArray(users) ? users.length : 0}
              rowsPerPage={usersRowsPerPage}
              page={usersPage}
              onPageChange={handleUsersChangePage}
              onRowsPerPageChange={handleUsersChangeRowsPerPage}
              labelRowsPerPage="Users per page:"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} of ${count !== -1 ? count : `more than ${to}`} users`
              }
            />
          </TableContainer>
        </Box>
      )}

      {activeTab === 4 && (
        <Box>
          {/* Analytics */}
          <Typography variant="h6" gutterBottom>
            Analytics & Reports
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Revenue Summary
                  </Typography>
                  <Typography variant="h4" color="success.main" gutterBottom>
                    ₹{stats.totalRevenue}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total revenue from completed bookings
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Occupancy Rate
                  </Typography>
                  <Typography variant="h4" color="warning.main" gutterBottom>
                    {((stats.totalOccupied / stats.totalSpaces) * 100).toFixed(1)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Current space utilization
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Area Performance Analytics
                  </Typography>
                  
                  {/* Area Performance Charts */}
                  <Grid container spacing={3} sx={{ mt: 2 }}>
                    {/* Occupancy Rate Doughnut Chart */}
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>
                            Overall Occupancy Distribution
                          </Typography>
                          <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                            <Doughnut 
                              data={{
                                labels: ['Available', 'Occupied'],
                                datasets: [{
                                  data: [
                                    areas.reduce((sum, area) => sum + area.availableSpaces, 0),
                                    areas.reduce((sum, area) => sum + (area.totalSpaces - area.availableSpaces), 0)
                                  ],
                                  backgroundColor: [
                                    'rgba(75, 192, 192, 0.8)',
                                    'rgba(255, 99, 132, 0.8)',
                                  ],
                                  borderColor: [
                                    'rgba(75, 192, 192, 1)',
                                    'rgba(255, 99, 132, 1)',
                                  ],
                                  borderWidth: 2,
                                }]
                              }}
                              options={{
                                responsive: true,
                                plugins: {
                                  legend: {
                                    position: 'bottom',
                                  },
                                  tooltip: {
                                    callbacks: {
                                      label: function(context) {
                                        const label = context.label || '';
                                        const value = context.parsed;
                                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                        const percentage = ((value / total) * 100).toFixed(1);
                                        return `${label}: ${value} spots (${percentage}%)`;
                                      }
                                    }
                                  }
                                }
                              }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                    {/* Area Capacity Bar Chart */}
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>
                            Area Capacity Comparison
                          </Typography>
                          <Box sx={{ height: 300 }}>
                            <Bar 
                              data={{
                                labels: areas.map(area => area.name.length > 10 ? area.name.substring(0, 10) + '...' : area.name),
                                datasets: [
                                  {
                                    label: 'Available Spots',
                                    data: areas.map(area => area.availableSpaces),
                                    backgroundColor: 'rgba(75, 192, 192, 0.8)',
                                    borderColor: 'rgba(75, 192, 192, 1)',
                                    borderWidth: 2,
                                  },
                                  {
                                    label: 'Occupied Spots',
                                    data: areas.map(area => area.totalSpaces - area.availableSpaces),
                                    backgroundColor: 'rgba(255, 99, 132, 0.8)',
                                    borderColor: 'rgba(255, 99, 132, 1)',
                                    borderWidth: 2,
                                  }
                                ]
                              }}
                              options={{
                                responsive: true,
                                plugins: {
                                  legend: {
                                    position: 'top',
                                  },
                                  tooltip: {
                                    callbacks: {
                                      afterLabel: function(context) {
                                        const areaIndex = context.dataIndex;
                                        const area = areas[areaIndex];
                                        const occupancyRate = (((area.totalSpaces - area.availableSpaces) / area.totalSpaces) * 100).toFixed(1);
                                        return `Occupancy: ${occupancyRate}%`;
                                      }
                                    }
                                  }
                                },
                                scales: {
                                  x: {
                                    stacked: true,
                                  },
                                  y: {
                                    stacked: true,
                                    beginAtZero: true,
                                    title: {
                                      display: true,
                                      text: 'Number of Spots'
                                    }
                                  },
                                },
                              }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                    {/* Occupancy Rate Line Chart */}
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>
                            Occupancy Rate by Area
                          </Typography>
                          <Box sx={{ height: 300 }}>
                            <Line 
                              data={{
                                labels: areas.map(area => area.name.length > 12 ? area.name.substring(0, 12) + '...' : area.name),
                                datasets: [{
                                  label: 'Occupancy Rate (%)',
                                  data: areas.map(area => ((area.totalSpaces - area.availableSpaces) / area.totalSpaces * 100).toFixed(1)),
                                  backgroundColor: 'rgba(255, 205, 86, 0.2)',
                                  borderColor: 'rgba(255, 205, 86, 1)',
                                  borderWidth: 3,
                                  fill: true,
                                  tension: 0.4,
                                  pointBackgroundColor: 'rgba(255, 205, 86, 1)',
                                  pointBorderColor: '#fff',
                                  pointBorderWidth: 2,
                                  pointRadius: 6,
                                }]
                              }}
                              options={{
                                responsive: true,
                                plugins: {
                                  legend: {
                                    display: false,
                                  },
                                  tooltip: {
                                    callbacks: {
                                      label: function(context) {
                                        const areaIndex = context.dataIndex;
                                        const area = areas[areaIndex];
                                        return [
                                          `Occupancy: ${context.parsed.y}%`,
                                          `Available: ${area.availableSpaces}/${area.totalSpaces} spots`
                                        ];
                                      }
                                    }
                                  }
                                },
                                scales: {
                                  y: {
                                    beginAtZero: true,
                                    max: 100,
                                    title: {
                                      display: true,
                                      text: 'Occupancy Rate (%)'
                                    },
                                    ticks: {
                                      callback: function(value) {
                                        return value + '%';
                                      }
                                    }
                                  },
                                },
                              }}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}

      {activeTab === 5 && (
        <Box>
          {/* Billing History - Admin View */}
          <AdminBillingHistory />
        </Box>
      )}

      {/* Area Add/Edit Dialog */}
      <Dialog open={areaDialog} onClose={() => setAreaDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          {selectedArea ? 'Edit Parking Area' : 'Add New Parking Area'}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {useMapPicker ? '🗺️ Using Interactive Map Selection' : '📝 Using Manual Coordinate Input'}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Area Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
            
            {/* Location Selection Section */}
            <Grid item xs={12}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MyLocation fontSize="small" />
                  Location Selection
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Button
                    variant={useMapPicker ? 'contained' : 'outlined'}
                    onClick={() => setUseMapPicker(true)}
                    size="small"
                  >
                    🗺️ Interactive Map
                  </Button>
                  <Button
                    variant={!useMapPicker ? 'contained' : 'outlined'}
                    onClick={() => setUseMapPicker(false)}
                    size="small"
                  >
                    📝 Manual Input
                  </Button>
                </Box>
              </Box>

              {useMapPicker ? (
                <LocationPicker
                  initialCoordinates={{ lat: formData.latitude, lng: formData.longitude }}
                  onLocationSelect={handleLocationSelect}
                  existingAreas={areas}
                />
              ) : (
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Latitude"
                      type="number"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      inputProps={{ step: 0.000001, min: -90, max: 90 }}
                      required
                      helperText="GPS latitude coordinate (e.g., 18.5204 for Pune)"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Longitude"
                      type="number"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      inputProps={{ step: 0.000001, min: -180, max: 180 }}
                      required
                      helperText="GPS longitude coordinate (e.g., 73.8567 for Pune)"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MyLocation fontSize="small" />
                      Quick Location Presets (Pune)
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFormData({ ...formData, latitude: 18.5304, longitude: 73.8567, location: 'Shivajinagar, Pune' })}
                      >
                        Shivajinagar
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFormData({ ...formData, latitude: 18.5679, longitude: 73.9143, location: 'Viman Nagar, Pune' })}
                      >
                        Viman Nagar
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFormData({ ...formData, latitude: 18.5912, longitude: 73.7389, location: 'Hinjewadi Phase 1, Pune' })}
                      >
                        Hinjewadi
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFormData({ ...formData, latitude: 18.5196, longitude: 73.8553, location: 'FC Road, Pune' })}
                      >
                        FC Road
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={() => setFormData({ ...formData, latitude: 18.5074, longitude: 73.8077, location: 'Kothrud, Pune' })}
                      >
                        Kothrud
                      </Button>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      💡 Tip: Use the preset buttons above or enter GPS coordinates manually. 
                      You can find coordinates by right-clicking on Google Maps.
                    </Typography>
                  </Grid>
                </Grid>
              )}
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Total Spaces"
                type="number"
                value={formData.totalSpaces}
                onChange={(e) => setFormData({ ...formData, totalSpaces: e.target.value })}
                inputProps={{ min: 10, max: 200 }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="2W Spaces"
                type="number"
                value={formData.twoWheelerSpaces}
                onChange={(e) => setFormData({ ...formData, twoWheelerSpaces: e.target.value })}
                inputProps={{ min: 0, max: formData.totalSpaces }}
                helperText="Number of two-wheeler spaces"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="4W Spaces"
                type="number"
                value={formData.fourWheelerSpaces}
                onChange={(e) => setFormData({ ...formData, fourWheelerSpaces: e.target.value })}
                inputProps={{ min: 0, max: formData.totalSpaces }}
                helperText="Number of four-wheeler spaces"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="2W Price/Hour (₹)"
                type="number"
                value={formData.twoWheelerPrice}
                onChange={(e) => setFormData({ ...formData, twoWheelerPrice: e.target.value })}
                inputProps={{ min: 1, step: 0.5 }}
              />
              <TextField
                fullWidth
                label="4W Price/Hour (₹)"
                type="number"
                value={formData.fourWheelerPrice}
                onChange={(e) => setFormData({ ...formData, fourWheelerPrice: e.target.value })}
                inputProps={{ min: 1, step: 0.5 }}
                sx={{ mt: 2 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAreaDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveArea} variant="contained" disabled={loading}>
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Booking Details Dialog */}
      <Dialog open={bookingDialog} onClose={() => setBookingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Booking Details
        </DialogTitle>
        <DialogContent>
          {selectedBooking && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                <strong>Booking ID:</strong> {selectedBooking.id}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>User:</strong> {selectedBooking.userId}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Area:</strong> {selectedBooking.areaName}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Space:</strong> {selectedBooking.spaceNumber || selectedBooking.spaceId}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Vehicle:</strong> {selectedBooking.vehicleNumber} ({selectedBooking.vehicleType})
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Start Time:</strong> {new Date(selectedBooking.startTime).toLocaleString()}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>End Time:</strong> {new Date(selectedBooking.endTime).toLocaleString()}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Total Cost:</strong> ₹{selectedBooking.totalCost}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Status:</strong> 
                <Chip
                  label={selectedBooking.status}
                  color={getStatusColor(selectedBooking.status)}
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBookingDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default AdminDashboard
