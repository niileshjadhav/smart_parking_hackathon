import React, { useState, useEffect, useCallback } from 'react'
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  TextField,
  Grid,
  IconButton,
  Tooltip,
  Chip,
  CircularProgress
} from '@mui/material'
import {
  LocationOn,
  MyLocation,
  Search,
  GpsFixed,
  Map as MapIcon,
  Place as PlaceIcon
} from '@mui/icons-material'

const LocationPicker = ({ 
  initialCoordinates = { lat: 18.5204, lng: 73.8567 }, 
  onLocationSelect,
  existingAreas = [],
  disabled = false 
}) => {
  const [selectedLocation, setSelectedLocation] = useState(initialCoordinates)
  const [userLocation, setUserLocation] = useState(null)
  const [locationLoading, setLocationLoading] = useState(false)
  const [mapInitialized, setMapInitialized] = useState(false)
  const [searchAddress, setSearchAddress] = useState('')
  const [error, setError] = useState('')

  // Map simulation data - In real implementation, this would be a Google Maps or similar integration
  const [mapCenter, setMapCenter] = useState(initialCoordinates)
  const [zoom, setZoom] = useState(13)

  useEffect(() => {
    setSelectedLocation(initialCoordinates)
    setMapCenter(initialCoordinates)
  }, [initialCoordinates])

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
        lat: position.coords.latitude,
        lng: position.coords.longitude
      }
      
      setUserLocation(location)
      setMapCenter(location)
      setSelectedLocation(location)
      
      if (onLocationSelect) {
        onLocationSelect(location)
      }
      
    } catch (error) {
      console.error('❌ Error getting location:', error)
      setError('Failed to get your location. Please enable location access.')
    } finally {
      setLocationLoading(false)
    }
  }

  // Simulate map click for coordinate selection
  const handleMapClick = (event) => {
    if (disabled) return
    
    // In a real implementation, this would get coordinates from the map click event
    // For simulation, we'll use predefined coordinates based on click area
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    // Convert click position to approximate coordinates (simulation)
    const latOffset = ((y - rect.height / 2) / rect.height) * -0.02
    const lngOffset = ((x - rect.width / 2) / rect.width) * 0.02
    
    const newLocation = {
      lat: parseFloat((mapCenter.lat + latOffset).toFixed(6)),
      lng: parseFloat((mapCenter.lng + lngOffset).toFixed(6))
    }
    
    setSelectedLocation(newLocation)
    
    if (onLocationSelect) {
      onLocationSelect(newLocation)
    }
  }

  // Manual coordinate input
  const handleManualInput = (field, value) => {
    const numValue = parseFloat(value)
    if (isNaN(numValue)) return
    
    const newLocation = {
      ...selectedLocation,
      [field]: numValue
    }
    
    setSelectedLocation(newLocation)
    setMapCenter(newLocation)
    
    if (onLocationSelect) {
      onLocationSelect(newLocation)
    }
  }

  // Search for address (simulation)
  const handleAddressSearch = () => {
    if (!searchAddress.trim()) return
    
    // Simulate geocoding - in real app, use Google Geocoding API
    const searchLower = searchAddress.toLowerCase()
    let searchResult = null
    
    if (searchLower.includes('shivajinagar')) {
      searchResult = { lat: 18.5304, lng: 73.8567 }
    } else if (searchLower.includes('viman nagar')) {
      searchResult = { lat: 18.5679, lng: 73.9143 }
    } else if (searchLower.includes('hinjewadi')) {
      searchResult = { lat: 18.5912, lng: 73.7389 }
    } else if (searchLower.includes('fc road')) {
      searchResult = { lat: 18.5196, lng: 73.8553 }
    } else if (searchLower.includes('kothrud')) {
      searchResult = { lat: 18.5074, lng: 73.8077 }
    } else {
      setError('Location not found. Try using preset locations or manual coordinates.')
      return
    }
    
    setSelectedLocation(searchResult)
    setMapCenter(searchResult)
    setSearchAddress('')
    setError('')
    
    if (onLocationSelect) {
      onLocationSelect(searchResult)
    }
  }

  // Check if selected location is too close to existing areas
  const isLocationTooClose = () => {
    const MIN_DISTANCE = 0.1 // 100 meters minimum distance
    
    return existingAreas.some(area => {
      if (!area.coordinates) return false
      
      const distance = calculateDistance(
        selectedLocation.lat,
        selectedLocation.lng,
        area.coordinates.lat,
        area.coordinates.lng
      )
      
      return distance < MIN_DISTANCE
    })
  }

  // Calculate distance between two coordinates
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371 // Radius of Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLng = (lng2 - lng1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }

  const presetLocations = [
    { name: 'Shivajinagar', lat: 18.5304, lng: 73.8567 },
    { name: 'Viman Nagar', lat: 18.5679, lng: 73.9143 },
    { name: 'Hinjewadi Phase 1', lat: 18.5912, lng: 73.7389 },
    { name: 'FC Road', lat: 18.5196, lng: 73.8553 },
    { name: 'Kothrud', lat: 18.5074, lng: 73.8077 },
    { name: 'Wakad', lat: 18.5978, lng: 73.7681 },
    { name: 'Baner', lat: 18.5593, lng: 73.7705 },
    { name: 'Aundh', lat: 18.5566, lng: 73.8076 }
  ]

  return (
    <Box sx={{
      minHeight: '100vh',
      background: `
        linear-gradient(135deg, #1e3a8a 0%, #3b82f6 25%, #06b6d4 50%, #10b981 75%, #059669 100%),
        radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(34, 197, 94, 0.3) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(59, 130, 246, 0.2) 0%, transparent 50%)
      `,
      position: 'relative',
      p: { xs: 2, md: 4 },
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"),
          linear-gradient(rgba(0,0,0,0.02), rgba(0,0,0,0.02))
        `,
        zIndex: -1,
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        backdropFilter: 'blur(1px)',
        zIndex: -1,
      }
    }}>
      <Box sx={{ 
        maxWidth: 1200, 
        mx: 'auto',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        p: { xs: 3, md: 4 },
        boxShadow: `
          0 25px 50px rgba(0,0,0,0.15),
          0 0 0 1px rgba(255,255,255,0.3),
          inset 0 1px 0 rgba(255,255,255,0.4)
        `,
        border: '1px solid rgba(255,255,255,0.2)',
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
          display: 'flex', 
          alignItems: 'center', 
          gap: 2,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #1e3a8a, #2563EB, #06b6d4, #10b981)',
          backgroundSize: '300% 300%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          mb: 1,
          textAlign: 'center',
          justifyContent: 'center',
          animation: 'gradient 3s ease infinite',
          '@keyframes gradient': {
            '0%': { backgroundPosition: '0% 50%' },
            '50%': { backgroundPosition: '100% 50%' },
            '100%': { backgroundPosition: '0% 50%' },
          },
          fontSize: { xs: '1.8rem', md: '2.5rem' }
        }}>
          <MapIcon sx={{ 
            fontSize: { xs: 35, md: 45 }, 
            color: '#2563EB',
            filter: 'drop-shadow(0 2px 4px rgba(37, 99, 235, 0.3))'
          }} />
          Smart Parking Location Picker
        </Typography>
        
        <Typography variant="body1" color="text.secondary" sx={{ 
          mb: 3, 
          textAlign: 'center',
          fontSize: '1.1rem',
          fontWeight: 500,
          opacity: 0.8
        }}>
          🚗 Click on the map to select coordinates, use your current location, or search for an address
        </Typography>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Location too close warning */}
      {isLocationTooClose() && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          ⚠️ Selected location is very close to an existing parking area. Consider choosing a different location.
        </Alert>
      )}

      {/* Controls */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={6}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'stretch', height: 40 }}>
            <TextField
              fullWidth
              label="Search Address"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              placeholder="e.g., Shivajinagar, Pune"
              size="small"
              onKeyPress={(e) => e.key === 'Enter' && handleAddressSearch()}
              sx={{ '& .MuiInputBase-root': { height: 40 } }}
            />
            <Button
              variant="outlined"
              onClick={handleAddressSearch}
              disabled={!searchAddress.trim()}
              startIcon={<Search />}
              size="small"
              sx={{ minWidth: 100, height: 40 }}
            >
              Search
            </Button>
          </Box>
        </Grid>
        <Grid item xs={12} md={6}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'stretch', height: 40 }}>
            <Button
              variant="outlined"
              onClick={getCurrentLocation}
              disabled={locationLoading}
              startIcon={locationLoading ? <CircularProgress size={16} /> : <MyLocation />}
              size="small"
              fullWidth
              sx={{ height: 40 }}
            >
              {locationLoading ? 'Detecting...' : 'Use My Location'}
            </Button>
            {userLocation && (
              <Tooltip title="User location detected">
                <Chip
                  icon={<GpsFixed />}
                  label="GPS"
                  color="success"
                  size="small"
                  sx={{ height: 40, fontSize: '0.8rem' }}
                />
              </Tooltip>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* Quick Preset Locations */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle2" gutterBottom>
          Quick Locations (Pune):
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {presetLocations.map((location) => (
            <Button
              key={location.name}
              size="small"
              variant="outlined"
              onClick={() => {
                setSelectedLocation({ lat: location.lat, lng: location.lng })
                setMapCenter({ lat: location.lat, lng: location.lng })
                if (onLocationSelect) {
                  onLocationSelect({ lat: location.lat, lng: location.lng })
                }
              }}
              sx={{ 
                fontSize: '0.75rem',
                backgroundColor: selectedLocation.lat === location.lat && selectedLocation.lng === location.lng 
                  ? 'primary.light' : 'transparent'
              }}
            >
              {location.name}
            </Button>
          ))}
        </Box>
      </Box>

      <Grid container spacing={2}>
        {/* Interactive Map */}
        <Grid item xs={12} md={8}>
          <Paper 
            elevation={3}
            sx={{ 
              height: 400, 
              position: 'relative', 
              background: 'linear-gradient(135deg, #e8f5e8 0%, #f0f8f0 100%)',
              border: '3px solid #4caf50',
              borderRadius: 3,
              cursor: disabled ? 'not-allowed' : 'crosshair',
              overflow: 'hidden',
              boxShadow: '0 8px 25px rgba(76, 175, 80, 0.2)',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 12px 35px rgba(76, 175, 80, 0.3)',
                transform: 'translateY(-2px)',
              }
            }}
            onClick={handleMapClick}
          >
            {/* Map Header */}
            <Box sx={{ 
              position: 'absolute', 
              top: 12, 
              left: 12, 
              right: 12,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
              backdropFilter: 'blur(8px)',
              borderRadius: 2,
              p: 1.5,
              zIndex: 10,
              border: '1px solid rgba(226, 232, 240, 0.8)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      p: 0.5,
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <MapIcon sx={{ fontSize: 16, color: '#FFFFFF' }} />
                  </Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: '#1E293B' }}>
                    Interactive Map - Click to select location
                  </Typography>
                </Box>
                <Chip 
                  label={`Zoom: ${zoom}x`} 
                  size="small" 
                  sx={{
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: '0.75rem'
                  }}
                />
              </Box>
            </Box>

            {/* Map Background Pattern */}
            <Box sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: `
                radial-gradient(circle at 25% 25%, rgba(76, 175, 80, 0.1) 0%, transparent 25%),
                radial-gradient(circle at 75% 75%, rgba(37, 99, 235, 0.1) 0%, transparent 25%),
                linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)
              `,
              backgroundSize: '100px 100px, 100px 100px, 25px 25px, 25px 25px',
              opacity: 0.6
            }} />

            {/* Roads/Streets Simulation */}
            <Box sx={{
              position: 'absolute',
              top: '30%',
              left: 0,
              right: 0,
              height: 3,
              background: 'linear-gradient(90deg, transparent 0%, #94A3B8 20%, #94A3B8 80%, transparent 100%)',
              opacity: 0.7
            }} />
            <Box sx={{
              position: 'absolute',
              top: '60%',
              left: 0,
              right: 0,
              height: 2,
              background: 'linear-gradient(90deg, transparent 0%, #CBD5E1 20%, #CBD5E1 80%, transparent 100%)',
              opacity: 0.6
            }} />
            <Box sx={{
              position: 'absolute',
              left: '40%',
              top: 0,
              bottom: 0,
              width: 3,
              background: 'linear-gradient(180deg, transparent 0%, #94A3B8 20%, #94A3B8 80%, transparent 100%)',
              opacity: 0.7
            }} />

            {/* Existing Areas with Enhanced Styling */}
            {existingAreas.map((area, index) => (
              area.coordinates && (
                <Box
                  key={area.id || index}
                  sx={{
                    position: 'absolute',
                    left: `${45 + (area.coordinates.lng - mapCenter.lng) * 2000}px`,
                    top: `${180 + (mapCenter.lat - area.coordinates.lat) * 2000}px`,
                    transform: 'translate(-50%, -50%)',
                    zIndex: 5,
                    animation: 'pulse 2s infinite'
                  }}
                >
                  <Tooltip 
                    title={`${area.name} - Existing Area`} 
                    arrow
                    componentsProps={{
                      tooltip: {
                        sx: {
                          background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                          fontSize: '0.875rem',
                          fontWeight: 600
                        }
                      }
                    }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <LocationOn 
                        sx={{ 
                          color: '#EF4444', 
                          fontSize: 28,
                          filter: 'drop-shadow(0 4px 8px rgba(239, 68, 68, 0.4))'
                        }} 
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -5,
                          left: -5,
                          right: -5,
                          bottom: -5,
                          borderRadius: '50%',
                          background: 'radial-gradient(circle, rgba(239, 68, 68, 0.2) 0%, transparent 70%)',
                          animation: 'pulse 2s infinite'
                        }}
                      />
                    </Box>
                  </Tooltip>
                </Box>
              )
            ))}

            {/* Selected Location Marker with Enhanced Animation */}
            <Box
              sx={{
                position: 'absolute',
                left: `${200 + (selectedLocation.lng - mapCenter.lng) * 2000}px`,
                top: `${180 + (mapCenter.lat - selectedLocation.lat) * 2000}px`,
                transform: 'translate(-50%, -50%)',
                zIndex: 8,
                animation: 'bounce 2s infinite'
              }}
            >
              <Tooltip 
                title={`Selected Location (${selectedLocation.lat}, ${selectedLocation.lng})`}
                arrow
                componentsProps={{
                  tooltip: {
                    sx: {
                      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                      fontSize: '0.875rem',
                      fontWeight: 600
                    }
                  }
                }}
              >
                <Box sx={{ position: 'relative' }}>
                  <PlaceIcon 
                    sx={{ 
                      color: '#2563EB', 
                      fontSize: 36,
                      filter: 'drop-shadow(0 6px 12px rgba(37, 99, 235, 0.5))'
                    }} 
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -8,
                      left: -8,
                      right: -8,
                      bottom: -8,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, rgba(37, 99, 235, 0.3) 0%, transparent 70%)',
                      animation: 'pulse 1.5s infinite'
                    }}
                  />
                </Box>
              </Tooltip>
            </Box>

            {/* User Location Marker with Enhanced Styling */}
            {userLocation && (
              <Box
                sx={{
                  position: 'absolute',
                  left: `${200 + (userLocation.lng - mapCenter.lng) * 2000}px`,
                  top: `${180 + (mapCenter.lat - userLocation.lat) * 2000}px`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 6
                }}
              >
                <Tooltip 
                  title="Your Current Location" 
                  arrow
                  componentsProps={{
                    tooltip: {
                      sx: {
                        background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                        fontSize: '0.875rem',
                        fontWeight: 600
                      }
                    }
                  }}
                >
                  <Box sx={{ position: 'relative' }}>
                    <GpsFixed 
                      sx={{ 
                        color: '#10B981', 
                        fontSize: 24,
                        filter: 'drop-shadow(0 4px 8px rgba(16, 185, 129, 0.4))'
                      }} 
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -6,
                        left: -6,
                        right: -6,
                        bottom: -6,
                        borderRadius: '50%',
                        border: '2px solid #10B981',
                        opacity: 0.6,
                        animation: 'ping 2s infinite'
                      }}
                    />
                  </Box>
                </Tooltip>
              </Box>
            )}

            {/* Enhanced Instructions Footer */}
            <Box sx={{
              position: 'absolute',
              bottom: 12,
              left: 12,
              right: 12,
              background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
              backdropFilter: 'blur(8px)',
              borderRadius: 2,
              p: 2,
              textAlign: 'center',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, backgroundColor: '#EF4444', borderRadius: '50%' }} />
                  <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748B' }}>
                    Existing Areas
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, backgroundColor: '#2563EB', borderRadius: '50%' }} />
                  <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748B' }}>
                    Selected Location
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 12, height: 12, backgroundColor: '#10B981', borderRadius: '50%' }} />
                  <Typography variant="caption" sx={{ fontWeight: 600, color: '#64748B' }}>
                    Your Location
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                🖱️ Click anywhere on the map to set new parking area location
              </Typography>
            </Box>

            {/* Loading Overlay when needed */}
            {locationLoading && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 20
                }}
              >
                <Box sx={{ textAlign: 'center' }}>
                  <CircularProgress size={40} sx={{ mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    Getting your location...
                  </Typography>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Manual Coordinates Input */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn />
                Selected Coordinates
              </Typography>
              
              <TextField
                fullWidth
                label="Latitude"
                type="number"
                value={selectedLocation.lat}
                onChange={(e) => handleManualInput('lat', e.target.value)}
                inputProps={{ step: 0.000001, min: -90, max: 90 }}
                size="small"
                sx={{ mb: 2 }}
                helperText="GPS latitude (-90 to 90)"
              />
              
              <TextField
                fullWidth
                label="Longitude"
                type="number"
                value={selectedLocation.lng}
                onChange={(e) => handleManualInput('lng', e.target.value)}
                inputProps={{ step: 0.000001, min: -180, max: 180 }}
                size="small"
                sx={{ mb: 2 }}
                helperText="GPS longitude (-180 to 180)"
              />

              <Box sx={{ textAlign: 'center', mb: 2 }}>
                <Button
                  variant="outlined"
                  size="small"
                  href={`https://maps.google.com/?q=${selectedLocation.lat},${selectedLocation.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={<MapIcon />}
                >
                  View on Google Maps
                </Button>
              </Box>

              <Alert severity="info" sx={{ fontSize: '0.8rem' }}>
                <Typography variant="caption">
                  💡 <strong>Tips:</strong><br/>
                  • Click map to select location<br/>
                  • Use presets for quick selection<br/>
                  • Enable GPS for current location<br/>
                  • Avoid placing too close to existing areas
                </Typography>
              </Alert>
              
              {existingAreas.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    📍 {existingAreas.length} existing area(s) shown in red
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      </Box>
    </Box>
  )
}

export default LocationPicker
