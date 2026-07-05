import React, { useState, useRef, useCallback } from 'react'
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Skeleton,
  Alert,
} from '@mui/material'
import {
  LocationOn as LocationIcon,
  DirectionsCar as CarIcon,
  TwoWheeler as BikeIcon,
} from '@mui/icons-material'

const MapView = ({ areas = [], userLocation, onAreaSelect, loading = false, error = null }) => {
  const [selectedArea, setSelectedArea] = useState(null)
  const mapRef = useRef(null)

  const handleAreaClick = (area) => {
    setSelectedArea(area)
    if (onAreaSelect) {
      onAreaSelect(area)
    }
  }

  const getStatusColor = (area) => {
    if (area.availableSpaces === 0) return 'error'
    if (area.availableSpaces < 5) return 'warning'
    return 'success'
  }

  const getStatusText = (area) => {
    if (area.availableSpaces === 0) return 'Full'
    if (area.availableSpaces < 5) return 'Limited'
    return 'Available'
  }

  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        <Skeleton variant="rectangular" height={400} />
        <Box sx={{ mt: 2 }}>
          <Skeleton variant="text" height={30} width="60%" />
          <Skeleton variant="text" height={20} width="40%" />
        </Box>
      </Box>
    )
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Nearby Parking Areas
        {userLocation && (
          <Chip
            icon={<LocationIcon />}
            label="Your Location"
            color="primary"
            size="small"
            sx={{ ml: 2 }}
          />
        )}
      </Typography>

      {/* Map placeholder - In a real app, you'd use Google Maps or similar */}
      <Paper 
        ref={mapRef}
        sx={{ 
          height: 400, 
          position: 'relative', 
          backgroundColor: '#f5f5f5',
          border: '2px dashed #ccc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <LocationIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="h6" color="text.secondary">
            Interactive Map View
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Map integration with parking areas and user location
          </Typography>
          
          {userLocation && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="primary">
                📍 Your Location: {userLocation.latitude?.toFixed(4)}, {userLocation.longitude?.toFixed(4)}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Area List */}
      <Typography variant="h6" gutterBottom>
        Available Parking Areas ({areas.length})
      </Typography>

      {areas.length === 0 ? (
        <Alert severity="info">
          No parking areas found in your area. Try expanding your search radius.
        </Alert>
      ) : (
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {areas.map((area) => (
            <Card 
              key={area._id || area.id}
              sx={{ 
                cursor: 'pointer',
                border: selectedArea?._id === area._id ? '2px solid primary.main' : '1px solid #e0e0e0',
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
              onClick={() => handleAreaClick(area)}
            >
              <CardContent sx={{ 
                p: 2, 
                '&:last-child': { pb: 2 },
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ 
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '70%'
                  }}>
                    {area.name}
                  </Typography>
                  <Chip
                    label={getStatusText(area)}
                    color={getStatusColor(area)}
                    size="small"
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <LocationIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 1 }} />
                  <Typography variant="body2" color="text.secondary" sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {area.location}
                  </Typography>
                </Box>

                {area.distance && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" color="primary">
                      📍 {area.distance.toFixed(2)} km away
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Available: {area.availableSpaces}/{area.totalSpaces} spaces
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <BikeIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      ₹{area.pricePerHour?.['2W'] || 0}/hr
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CarIcon sx={{ fontSize: 16, color: 'text.secondary', mr: 0.5 }} />
                    <Typography variant="body2" color="text.secondary">
                      ₹{area.pricePerHour?.['4W'] || 0}/hr
                    </Typography>
                  </Box>
                </Box>

                {area.amenities && area.amenities.length > 0 && (
                  <Box sx={{ flexGrow: 1, mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Amenities:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {area.amenities.slice(0, 3).map((amenity, index) => (
                        <Chip
                          key={index}
                          label={amenity}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      ))}
                      {area.amenities.length > 3 && (
                        <Chip
                          label={`+${area.amenities.length - 3} more`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.7rem' }}
                        />
                      )}
                    </Box>
                  </Box>
                )}

                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 'auto' }}
                  disabled={area.availableSpaces === 0}
                >
                  {area.availableSpaces === 0 ? 'No Spaces Available' : 'View Details'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  )
}

export default MapView
