import React, { useState, useEffect } from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Alert,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip
} from '@mui/material'
import {
  LocationOn,
  DirectionsCar,
  TwoWheeler,
  LocalParking,
  AccessTime,
  AttachMoney,
  Security,
  ElectricCar,
  MyLocation,
  Search,
  GpsFixed
} from '@mui/icons-material'
import { parkingAPI } from '../services/parkingService'

const AreaSelection = ({ onAreaSelect }) => {
  const [selectedVehicleType, setSelectedVehicleType] = useState('')
  const [searchLocation, setSearchLocation] = useState('')
  const [searchMode, setSearchMode] = useState('automatic') // 'automatic' or 'manual'
  const [userLocation, setUserLocation] = useState(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [parkingAreas, setParkingAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Get user's current location
  const getCurrentLocation = async () => {
    setLocationLoading(true)
    setError('')
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser')
      setLocationLoading(false)
      return
    }

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        })
      })

      const location = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      }
      
      setUserLocation(location)
      
      // Fetch nearby areas within 5km radius
      await fetchNearbyAreas(location.latitude, location.longitude)
      
    } catch (error) {
      console.error('❌ Error getting location:', error)
      setError('Failed to get your location. Please enable location access or switch to manual search.')
    } finally {
      setLocationLoading(false)
    }
  }

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371 // Radius of Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c // Distance in kilometers
  }

  // Fetch nearby parking areas within 5km radius
  const fetchNearbyAreas = async (latitude, longitude) => {
    try {
      setLoading(true)
      
      // Use the nearby areas API endpoint
      const areas = await parkingAPI.getNearbyAreas(latitude, longitude, 5)
      
      // Transform API response
      const transformedAreas = areas.map(area => ({
        id: area._id || area.id,
        name: area.name,
        location: area.location,
        description: area.description,
        totalSpaces: area.totalSpaces,
        availableSpaces: area.availableSpaces || area.totalSpaces,
        pricePerHour: area.pricePerHour,
        amenities: area.amenities || [],
        coordinates: area.coordinates,
        distance: area.distance,
        isActive: area.isActive !== false
      }))
      
      // Sort by distance
      transformedAreas.sort((a, b) => (a.distance || 0) - (b.distance || 0))
      
      setParkingAreas(transformedAreas)
    } catch (error) {
      console.error('❌ Failed to fetch nearby areas:', error)
      setError(`Failed to fetch nearby areas: ${error.message}`)
      setParkingAreas([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch all parking areas for manual search
  const fetchAllAreas = async () => {
    try {
      setLoading(true)
      setError('')
      const areas = await parkingAPI.getAllAreas()
      
      // Transform API response
      const transformedAreas = areas.map(area => ({
        id: area._id || area.id,
        name: area.name,
        location: area.location,
        description: area.description,
        totalSpaces: area.totalSpaces,
        availableSpaces: area.availableSpaces || area.totalSpaces,
        pricePerHour: area.pricePerHour,
        amenities: area.amenities || [],
        coordinates: area.coordinates,
        isActive: area.isActive !== false
      }))
      
      setParkingAreas(transformedAreas)
    } catch (error) {
      console.error('❌ Failed to fetch parking areas:', error)
      setError(`Backend API Error: ${error.message}. Please ensure the backend server is running.`)
      setParkingAreas([])
    } finally {
      setLoading(false)
    }
  }

  // Handle search mode change
  const handleSearchModeChange = (event, newMode) => {
    if (newMode !== null) {
      setSearchMode(newMode)
      setError('')
      
      if (newMode === 'automatic') {
        getCurrentLocation()
      } else {
        fetchAllAreas()
      }
    }
  }

  // Fetch parking areas from API
  useEffect(() => {
    if (searchMode === 'automatic') {
      getCurrentLocation()
    } else {
      fetchAllAreas()
    }
  }, [])

  // Filter areas based on search mode
  const filteredAreas = parkingAreas.filter(area => {
    const matchesLocation = searchMode === 'automatic' || searchLocation === '' || 
      area.name.toLowerCase().includes(searchLocation.toLowerCase()) ||
      area.location.toLowerCase().includes(searchLocation.toLowerCase())
    
    // Filter by vehicle type
    const matchesVehicleType = selectedVehicleType === '' || 
      (area.pricePerHour && area.pricePerHour[selectedVehicleType])
    
    return matchesLocation && matchesVehicleType
  })

  const getAvailableCount = (area, vehicleType) => {
    if (!vehicleType) return area.availableSpaces
    // For now, return the total available spaces since we don't have vehicle-specific counts from API
    // This could be enhanced later to call a specific API endpoint for vehicle-type availability
    return area.availableSpaces
  }

  const getAmenityIcon = (amenity) => {
    switch (amenity.toLowerCase()) {
      case 'security':
        return <Security fontSize="small" />
      case 'ev charging':
        return <ElectricCar fontSize="small" />
      case 'cctv':
        return <Security fontSize="small" />
      default:
        return <LocalParking fontSize="small" />
    }
  }

  const handleSelectArea = (area) => {
    if (!selectedVehicleType) {
      setError('Please select vehicle type first')
      return
    }
    
    const availableSpaces = getAvailableCount(area, selectedVehicleType)
    if (availableSpaces === 0) {
      setError(`No ${selectedVehicleType} spaces available in this area`)
      return
    }
    
    onAreaSelect(area, selectedVehicleType)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <LocalParking />
        Select Parking Area
      </Typography>
      
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Choose from our premium parking locations across the city
      </Typography>

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading parking areas...
          </Typography>
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Error handling */}
      {!loading && parkingAreas.length === 0 && error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2">
            🔴 No parking areas available. Please ensure the backend server is running.
          </Typography>
        </Alert>
      )}

      {/* Content - only show when not loading */}
      {!loading && (
        <>

      {/* Search Mode Toggle and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          {/* Search Mode Toggle */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Search />
              Search Mode
            </Typography>
            <ToggleButtonGroup
              value={searchMode}
              exclusive
              onChange={handleSearchModeChange}
              aria-label="search mode"
              sx={{ mb: 2 }}
            >
              <ToggleButton value="automatic" aria-label="automatic search">
                <MyLocation sx={{ mr: 1 }} />
                Automatic (5km radius)
              </ToggleButton>
              <ToggleButton value="manual" aria-label="manual search">
                <Search sx={{ mr: 1 }} />
                Manual Search
              </ToggleButton>
            </ToggleButtonGroup>
            
            {searchMode === 'automatic' && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {locationLoading ? (
                  <>
                    <CircularProgress size={16} />
                    <Typography variant="body2" color="text.secondary">
                      Detecting your location...
                    </Typography>
                  </>
                ) : userLocation ? (
                  <>
                    <GpsFixed color="success" fontSize="small" />
                    <Typography variant="body2" color="success.main">
                      Location detected • Showing areas within 5km
                    </Typography>
                    <Tooltip title="Refresh location">
                      <IconButton size="small" onClick={getCurrentLocation}>
                        <MyLocation fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </>
                ) : (
                  <Button
                    size="small"
                    startIcon={<MyLocation />}
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                  >
                    Detect Location
                  </Button>
                )}
              </Box>
            )}
          </Box>

          {/* Vehicle Type and Search Filters */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Vehicle Type</InputLabel>
                <Select
                  value={selectedVehicleType}
                  label="Vehicle Type"
                  onChange={(e) => setSelectedVehicleType(e.target.value)}
                >
                  <MenuItem value="2W">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TwoWheeler />
                      Two Wheeler
                    </Box>
                  </MenuItem>
                  <MenuItem value="4W">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <DirectionsCar />
                      Four Wheeler
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Search Location"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                placeholder="Enter area name or location"
                disabled={searchMode === 'automatic'}
                helperText={searchMode === 'automatic' ? 'Disabled in automatic mode' : 'Search by area name or location'}
              />
            </Grid>
          </Grid>
          
          {!selectedVehicleType && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Please select vehicle type to see availability
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Parking Areas */}
      <Grid container spacing={3}>
        {filteredAreas.map((area) => {
          const availableSpaces = getAvailableCount(area, selectedVehicleType)
          const isAvailable = availableSpaces > 0
          const pricePerHour = selectedVehicleType ? area.pricePerHour[selectedVehicleType] : 'Select vehicle type'
          
          return (
            <Grid item xs={12} md={6} lg={4} key={area.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: selectedVehicleType && isAvailable ? '2px solid #1976d2' : '1px solid #e0e0e0',
                  '&:hover': {
                    boxShadow: 6,
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease-in-out'
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Header */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {area.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <LocationOn fontSize="small" />
                        {area.location}
                        {area.distance && (
                          <Chip
                            label={`${area.distance.toFixed(1)} km away`}
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Typography>
                      {area.coordinates && (
                        <Button
                          size="small"
                          href={`https://maps.google.com/?q=${area.coordinates.lat},${area.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ fontSize: '0.8rem', minWidth: 'auto', mt: 1 }}
                        >
                          View Map
                        </Button>
                      )}
                    </Box>
                    <Avatar sx={{ bgcolor: isAvailable ? 'success.main' : 'error.main' }}>
                      <LocalParking />
                    </Avatar>
                  </Box>

                  {/* Description */}
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {area.description}
                  </Typography>

                  {/* Stats */}
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" color="primary">
                          {area.totalSpaces}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Total Spaces
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" color={isAvailable ? 'success.main' : 'error.main'}>
                          {selectedVehicleType ? availableSpaces : area.availableSpaces}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Available Now
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Pricing */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AttachMoney color="primary" />
                    <Typography variant="body1" fontWeight="bold">
                      {typeof pricePerHour === 'number' ? `₹${pricePerHour}/hour` : pricePerHour}
                    </Typography>
                  </Box>

                  {/* Amenities */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Amenities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {area.amenities.slice(0, 3).map((amenity, index) => (
                        <Chip
                          key={index}
                          label={amenity}
                          size="small"
                          icon={getAmenityIcon(amenity)}
                          variant="outlined"
                        />
                      ))}
                      {area.amenities.length > 3 && (
                        <Chip
                          label={`+${area.amenities.length - 3} more`}
                          size="small"
                          variant="outlined"
                          color="primary"
                        />
                      )}
                    </Box>
                  </Box>
                </CardContent>

                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={() => handleSelectArea(area)}
                    disabled={!selectedVehicleType || !isAvailable}
                    startIcon={<AccessTime />}
                  >
                    {!selectedVehicleType 
                      ? 'Select Vehicle Type' 
                      : !isAvailable 
                        ? 'No Spaces Available' 
                        : 'Select This Area'
                    }
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      {filteredAreas.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No parking areas found matching your search
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your search criteria
          </Typography>
        </Box>
      )}
      
      </>
      )}
    </Box>
  )
}

export default AreaSelection
