import React, { useState, useEffect } from 'react'
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tab,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import {
  LocationOn as LocationIcon,
  Refresh as RefreshIcon,
  Map as MapIcon,
  DirectionsCar as ParkingIcon,
  History as HistoryIcon,
  Payment as BillingIcon,
  MyLocation as MyLocationIcon,
  Search as SearchIcon,
  Public as PublicIcon,
  NearMe as NearbyIcon,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AreaCard from '../components/AreaCard'
import ActiveBookingsManager from '../components/ActiveBookingsManager'
import BookingHistory from '../components/BookingHistory'
import BillingHistory from '../components/BillingHistory'
import { parkingAPI } from '../services/parkingService'

const UserDashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [apiStatus, setApiStatus] = useState('checking') // 'checking', 'connected', 'offline'
  const [userLocation, setUserLocation] = useState(null)
  const [sortBy, setSortBy] = useState('distance')
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentTab, setCurrentTab] = useState(0) // 0: Find Parking, 1: Active Bookings, 2: History, 3: Billing
  const [locationMode, setLocationMode] = useState('nearby') // 'nearby' or 'all'
  const [searchRadius, setSearchRadius] = useState(5) // km
  const [locationLoading, setLocationLoading] = useState(false)

  // Clear any cached location data on component mount
  useEffect(() => {
    // Clear any potential cached location data
    console.log('🔄 UserDashboard mounting - clearing any cached location data')
    setUserLocation(null)
    localStorage.removeItem('userLocation') // Clear any cached location
    sessionStorage.removeItem('userLocation') // Clear session storage
    
    // Check if there are any existing locations in storage
    const storedLocation = localStorage.getItem('userLocation') || sessionStorage.getItem('userLocation')
    if (storedLocation) {
      console.warn('⚠️ Found persistent location data:', storedLocation)
      localStorage.removeItem('userLocation')
      sessionStorage.removeItem('userLocation')
    }
    
    initializeApp()
  }, [])

  // Handle URL parameters for tab navigation
  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab) {
      const tabIndex = parseInt(tab)
      if (tabIndex >= 0 && tabIndex <= 3) {
        setCurrentTab(tabIndex)
      }
    }
  }, [searchParams])

  // Debug useEffect to monitor userLocation changes
  useEffect(() => {
    if (userLocation) {
      console.log('📍 User location updated:', userLocation)
      console.log('📍 Location source: ', userLocation.isGeocoded ? 'Address Search' : 'GPS')
      console.log('📍 Location accuracy:', userLocation.accuracy ? `±${Math.round(userLocation.accuracy)}m` : 'Unknown')
    } else {
      console.log('🚫 User location cleared')
    }
  }, [userLocation])

  useEffect(() => {
    if (userLocation && locationMode === 'nearby') {
      fetchNearbyAreas()
    }
  }, [userLocation, locationMode, searchRadius])

  const initializeApp = async () => {
    // Clear any existing location first
    setUserLocation(null)
    
    // Try to get user location first for automatic nearby search
    await getUserLocation()
    // If location fails, fetch all areas
    if (!userLocation) {
      fetchAllAreas()
    }
  }

  // Function to clear current location
  const clearLocation = () => {
    console.log('🗑️ Clearing user location...')
    setUserLocation(null)
    localStorage.removeItem('userLocation')
    sessionStorage.removeItem('userLocation')
    setLocationMode('all')
    fetchAllAreas()
  }

  const getUserLocation = () => {
    return new Promise((resolve) => {
      setLocationLoading(true)
      
      // Clear any existing location first
      setUserLocation(null)
      
      if (navigator.geolocation) {
        console.log('🔍 Requesting fresh location...')
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: position.timestamp
            }
            console.log('📍 Fresh location obtained:', location)
            setUserLocation(location)
            setLocationMode('nearby')
            setLocationLoading(false)
            resolve(location)
          },
          (error) => {
            console.warn('❌ Location access denied/failed:', error)
            setUserLocation(null) // Ensure location is cleared on error
            setLocationLoading(false)
            setLocationMode('all')
            fetchAllAreas()
            resolve(null)
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0 // Always get fresh location, no cache
          }
        )
      } else {
        console.warn('❌ Geolocation not supported')
        setUserLocation(null)
        setLocationLoading(false)
        setLocationMode('all')
        fetchAllAreas()
        resolve(null)
      }
    })
  }

  const fetchAllAreas = async () => {
    try {
      setLoading(true)
      setError('')
      setApiStatus('checking')
      
      const response = await parkingAPI.getAllAreas()
      
      // Transform areas to include distance calculation if user location is available
      const areasWithDistance = response.map(area => ({
        ...area,
        id: area._id || area.id,
        distance: userLocation && area.coordinates ? 
          calculateDistance(
            userLocation.latitude, 
            userLocation.longitude, 
            area.coordinates.lat, 
            area.coordinates.lng
          ) : null
      }))
      
      setAreas(areasWithDistance)
      setApiStatus('connected')
    } catch (error) {
      console.error('❌ Error fetching areas from backend:', error)
      setApiStatus('offline')
      setError(`Backend API Error: ${error.message}. Please ensure the backend server is running.`)
      setAreas([]) // No fallback data - only show backend data
    } finally {
      setLoading(false)
    }
  }

  const fetchNearbyAreas = async () => {
    if (!userLocation) {
      fetchAllAreas()
      return
    }

    try {
      setLoading(true)
      setError('')
      setApiStatus('checking')
      
      // Use the getNearbyAreas API endpoint
      const nearbyAreas = await parkingAPI.getNearbyAreas(
        userLocation.latitude, 
        userLocation.longitude, 
        searchRadius
      )
      
      // Transform areas to include distance calculation
      const areasWithDistance = nearbyAreas.map(area => ({
        ...area,
        id: area._id || area.id,
        distance: area.distance || calculateDistance(
          userLocation.latitude, 
          userLocation.longitude, 
          area.coordinates?.lat || 0, 
          area.coordinates?.lng || 0
        )
      }))
      
      setAreas(areasWithDistance)
      setApiStatus('connected')
      
      if (areasWithDistance.length === 0) {
        setError(`No parking areas found within ${searchRadius}km. Try increasing the search radius or switch to "All Areas" mode.`)
      }
    } catch (error) {
      console.error('❌ Error fetching nearby areas:', error)
      setError(`Failed to fetch nearby areas: ${error.message}. Falling back to all areas.`)
      // Fallback to all areas
      fetchAllAreas()
    } finally {
      setLoading(false)
    }
  }

  // Manual location search
  const handleManualLocationSearch = async (address) => {
    if (!address.trim()) return;
    
    try {
      setLocationLoading(true);
      
      // Use geocoding service (you can replace this with your preferred geocoding API)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const location = {
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon)
        };
        
        setUserLocation(location);
        setLocationMode('nearby');
        
        // Fetch nearby areas with the new location
        await fetchNearbyAreas(location);
        
        alert(`Location updated to: ${data[0].display_name}`);
      } else {
        alert('Location not found. Please try a different address.');
      }
    } catch (error) {
      console.error('Error searching location:', error);
      alert('Error searching for location. Please try again.');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSearchLocation = async (customLocation = null) => {
    if (customLocation) {
      setUserLocation(customLocation)
      setLocationMode('nearby')
    } else {
      // Ask user for preference: GPS or manual address
      const useGPS = window.confirm('Use your current GPS location? Click Cancel to enter an address manually.');
      
      if (useGPS) {
        await getUserLocation()
      } else {
        const address = prompt('Enter an address or location to search:');
        if (address) {
          await handleManualLocationSearch(address);
        }
      }
    }
  }

  const handleToggleLocationMode = () => {
    const newMode = locationMode === 'nearby' ? 'all' : 'nearby'
    setLocationMode(newMode)
    
    if (newMode === 'nearby' && userLocation) {
      fetchNearbyAreas()
    } else if (newMode === 'all') {
      fetchAllAreas()
    } else {
      getUserLocation()
    }
  }

  // Helper function to calculate distance between two coordinates
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371 // Radius of the Earth in kilometers
    const dLat = deg2rad(lat2 - lat1)
    const dLon = deg2rad(lon2 - lon1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const d = R * c // Distance in kilometers
    return Math.round(d * 10) / 10 // Round to 1 decimal place
  }

  const deg2rad = (deg) => {
    return deg * (Math.PI / 180)
  }

  const handleBookingUpdate = (bookingCreated = false) => {
    // Refresh areas based on current mode
    if (locationMode === 'nearby' && userLocation) {
      fetchNearbyAreas()
    } else {
      fetchAllAreas()
    }
    
    // If a booking was created, switch to Active Bookings tab
    if (bookingCreated) {
      setCurrentTab(1) // Tab index 1 is "Active Bookings"
    }
  }

  // Custom TabPanel component
  function TabPanel(props) {
    const { children, value, index, ...other } = props;
    
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box sx={{ pt: 3 }}>
            {children}
          </Box>
        )}
      </div>
    );
  }

  // Add distance to areas when user location is available
  const addDistanceToAreas = (areasData) => {
    if (!userLocation) return areasData;
    
    return areasData.map(area => {
      if (area.location?.coordinates && area.location.coordinates.length === 2) {
        const [lon, lat] = area.location.coordinates;
        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          lat,
          lon
        );
        return { ...area, distance: parseFloat(distance.toFixed(1)) };
      }
      return area;
    });
  };

  const filteredAndSortedAreas = addDistanceToAreas(areas)
    .filter((area) => {
      if (filterStatus === 'available' && area.availableSpaces === 0) {
        return false
      }
      if (filterStatus === 'occupied' && area.availableSpaces > 0) {
        return false
      }
      if (searchQuery && !area.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !area.location.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      return area.isActive !== false // Only show active areas
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'distance':
          if (a.distance === null && b.distance === null) return 0
          if (a.distance === null) return 1
          if (b.distance === null) return -1
          return a.distance - b.distance
        case 'price':
          // Sort by 2W price as default
          return (a.pricePerHour?.['2W'] || 0) - (b.pricePerHour?.['2W'] || 0)
        case 'name':
          return a.name.localeCompare(b.name)
        case 'availability':
          return b.availableSpaces - a.availableSpaces
        default:
          return 0
      }
    })

  if (user?.role === 'admin') {
    navigate('/admin')
    return null
  }

  return (
    <Box sx={{ 
      py: 3,
      px: 2,
      minHeight: '100vh'
    }}>
      <Box sx={{ 
        maxWidth: 1200, 
        mx: 'auto',
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        p: 4,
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
        <Typography variant="h3" gutterBottom sx={{
          fontWeight: 700,
          background: 'linear-gradient(135deg, #1e3a8a, #2563EB, #06b6d4, #10b981)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 3,
          textAlign: 'center'
        }}>
          🚗 Parking Dashboard
        </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* API Status Indicator */}
      {apiStatus === 'offline' && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2">
              🔴 Backend API not available - Please start the backend server to view parking areas
            </Typography>
            <Button
              size="small"
              variant="outlined"
              onClick={() => locationMode === 'nearby' ? fetchNearbyAreas() : fetchAllAreas()}
              startIcon={<RefreshIcon />}
            >
              Retry Connection
            </Button>
          </Box>
        </Alert>
      )}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs 
          value={currentTab} 
          onChange={(e, newValue) => setCurrentTab(newValue)}
          aria-label="parking dashboard tabs"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              minWidth: 'auto',
              fontSize: '0.875rem'
            }
          }}
        >
          <Tab 
            icon={<ParkingIcon />} 
            label="Find Parking" 
            id="tab-0" 
            aria-controls="tabpanel-0"
            iconPosition="start"
          />
          <Tab 
            icon={<ParkingIcon />} 
            label="Active Bookings" 
            id="tab-1" 
            aria-controls="tabpanel-1"
            iconPosition="start"
          />
          <Tab 
            icon={<HistoryIcon />} 
            label="Booking History" 
            id="tab-2" 
            aria-controls="tabpanel-2"
            iconPosition="start"
          />
          <Tab 
            icon={<BillingIcon />} 
            label="Payment History" 
            id="tab-3" 
            aria-controls="tabpanel-3"
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {/* Tab Panel 0: Find Parking */}
      <TabPanel value={currentTab} index={0}>
        {/* API Status Indicator */}
        {!loading && areas.length === 0 && apiStatus === 'offline' && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body2">
              No parking areas available. Please ensure the backend server is running and try again.
            </Typography>
          </Alert>
        )}

        {/* Location Mode Toggle */}
        <Alert 
          severity={userLocation ? "success" : "info"} 
          sx={{ mb: 2 }}
          action={
            <Button 
              size="small" 
              onClick={handleToggleLocationMode}
              startIcon={locationMode === 'nearby' ? <PublicIcon /> : <NearbyIcon />}
              disabled={locationLoading}
            >
              {locationMode === 'nearby' ? 'Show All Areas' : 'Show Nearby'}
            </Button>
          }
        >
          {userLocation 
            ? `📍 ${locationMode === 'nearby' ? `Showing areas within ${searchRadius}km of your location` : 'Showing all areas with distance from your location'}`
            : "📍 Location access not available. Showing all parking areas."
          }
        </Alert>

        {/* Filters and Search */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} >
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  label="Search areas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                  placeholder="Area name, location, address..."
                  InputProps={{
                    startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                  }}
                />
              </Grid>
              
              {locationMode === 'nearby' && userLocation && (
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Radius (km)</InputLabel>
                    <Select
                      value={searchRadius}
                      label="Radius (km)"
                      onChange={(e) => setSearchRadius(e.target.value)}
                    >
                      <MenuItem value={1}>1 km</MenuItem>
                      <MenuItem value={2}>2 km</MenuItem>
                      <MenuItem value={5}>5 km</MenuItem>
                      <MenuItem value={10}>10 km</MenuItem>
                      <MenuItem value={20}>20 km</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              )}
              
              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Status"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="available">Available</MenuItem>
                    <MenuItem value="occupied">Full</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Sort by</InputLabel>
                  <Select
                    value={sortBy}
                    label="Sort by"
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    {userLocation && <MenuItem value="distance">Distance</MenuItem>}
                    <MenuItem value="price">Price</MenuItem>
                    <MenuItem value="name">Name</MenuItem>
                    <MenuItem value="availability">Availability</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={locationMode === 'nearby' && userLocation ? 3 : 3}>
              
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Stats */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="success.main">
                  {areas.filter(a => a.availableSpaces > 0).length}
                </Typography>
                <Typography variant="body2">Areas with Spaces</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="error.main">
                  {areas.filter(a => a.availableSpaces === 0).length}
                </Typography>
                <Typography variant="body2">Full Areas</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="primary.main">
                  {areas.reduce((sum, a) => sum + (a.availableSpaces || 0), 0)}
                </Typography>
                <Typography variant="body2">Available Spaces</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h4" color="info.main">
                  {areas.length}
                </Typography>
                <Typography variant="body2">Total Areas</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Location Status and Mode Toggle */}
        <Card sx={{ mb: 2 }}>
          <CardContent sx={{ py: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationIcon color="primary" />
                  Parking Areas
                </Typography>
                
                {userLocation && (
                  <Chip
                    icon={<MyLocationIcon />}
                    label={`${userLocation.latitude.toFixed(3)}, ${userLocation.longitude.toFixed(3)}`}
                    variant="outlined"
                    size="small"
                    color="primary"
                  />
                )}
                
                {locationMode === 'nearby' && areas.length > 0 && (
                  <Chip
                    label={`${areas.length} areas within ${searchRadius}km`}
                    variant="filled"
                    size="small"
                    color="success"
                  />
                )}
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                <ToggleButtonGroup
                  value={locationMode}
                  exclusive
                  onChange={(e, newMode) => {
                    if (newMode) {
                      setLocationMode(newMode)
                      if (newMode === 'nearby') {
                        if (userLocation) {
                          fetchNearbyAreas()
                        } else {
                          getUserLocation()
                        }
                      } else {
                        fetchAllAreas()
                      }
                    }
                  }}
                  size="small"
                >
                  <ToggleButton value="nearby" disabled={!userLocation}>
                    <MyLocationIcon sx={{ mr: 1 }} />
                    Nearby
                  </ToggleButton>
                  <ToggleButton value="all">
                    <PublicIcon sx={{ mr: 1 }} />
                    All Areas
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Location Status Alert */}
        {locationMode === 'nearby' && userLocation && (
          <Alert severity="success" sx={{ mb: 2 }}>
            📍 Showing {areas.length} parking areas within {searchRadius}km of your location
          </Alert>
        )}
        
        {locationMode === 'all' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            🌍 Showing all available parking areas
          </Alert>
        )}
        
        {locationMode === 'nearby' && !userLocation && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            📍 Please set your location to see nearby parking areas
          </Alert>
        )}

        {/* Parking Spots Grid */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filteredAndSortedAreas.length > 0 ? (
              filteredAndSortedAreas.map((area) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={area._id || area.id}>
                  <AreaCard area={area} onBookingUpdate={handleBookingUpdate} />
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Card>
                  <CardContent sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      No parking areas found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Try adjusting your filters or search terms
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
        )}
      </TabPanel>

      {/* Tab Panel 1: Active Bookings */}
      <TabPanel value={currentTab} index={1}>
        <ActiveBookingsManager onBookingUpdate={handleBookingUpdate} />
      </TabPanel>

      {/* Tab Panel 2: Booking History */}
      <TabPanel value={currentTab} index={2}>
        <BookingHistory />
      </TabPanel>

      {/* Tab Panel 3: Billing History */}
      <TabPanel value={currentTab} index={3}>
        <BillingHistory />
      </TabPanel>
      </Box>
    </Box>
  )
}

export default UserDashboard
