import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Alert,
  Paper,
  Divider,
  CircularProgress,
  Tooltip
} from '@mui/material';
import {
  DirectionsCar,
  TwoWheeler,
  LocalParking,
  CheckCircle,
  Cancel,
  Person,
  AccessTime,
  Refresh
} from '@mui/icons-material';
import { parkingAPI } from '../services/parkingService';

const ParkingGrid = () => {
  const [selectedArea, setSelectedArea] = useState('');
  const [areas, setAreas] = useState([]);
  const [allSpaces, setAllSpaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all parking areas
  useEffect(() => {
    const fetchAreas = async () => {
      try {
        const areasData = await parkingAPI.getAllAreas();
        setAreas(areasData);
        if (areasData.length > 0) {
          setSelectedArea(areasData[0]._id);
        }
      } catch (error) {
        console.error('Failed to fetch areas:', error);
        setError('Failed to load parking areas');
      }
    };
    fetchAreas();
  }, []);

  // Fetch spaces for selected area
  useEffect(() => {
    const fetchSpaces = async () => {
      if (!selectedArea) return;
      
      try {
        setLoading(true);
        setError('');
        const spacesData = await parkingAPI.getAllSpacesByArea(selectedArea);
        setAllSpaces(spacesData);
      } catch (error) {
        console.error('Failed to fetch spaces:', error);
        setError('Failed to load parking spaces');
        setAllSpaces([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSpaces();
  }, [selectedArea]);

  const getSpaceStatusColor = (space) => {
    switch (space.status) {
      case 'available':
        return '#4caf50'; // green
      case 'occupied':
        return '#f44336'; // red
      case 'reserved':
        return '#ff9800'; // orange
      case 'maintenance':
        return '#9e9e9e'; // grey
      default:
        return '#9e9e9e';
    }
  };

  const getSpaceIcon = (space) => {
    return space.vehicleType === '2W' ? <TwoWheeler /> : <DirectionsCar />;
  };

  const refreshSpaces = () => {
    if (selectedArea) {
      setAllSpaces([]);
      // Re-fetch spaces
      const fetchSpaces = async () => {
        try {
          setLoading(true);
          const spacesData = await parkingAPI.getAllSpacesByArea(selectedArea);
          setAllSpaces(spacesData);
        } catch (error) {
          setError('Failed to refresh parking spaces');
        } finally {
          setLoading(false);
        }
      };
      fetchSpaces();
    }
  };

  // Group spaces by section and floor
  const spacesBySection = allSpaces.reduce((acc, space) => {
    const section = space.section || 'Default';
    const floor = space.floor || 1;
    const key = `${section} - Floor ${floor}`;
    
    if (!acc[key]) acc[key] = [];
    acc[key].push(space);
    return acc;
  }, {});

  // Statistics
  const stats = {
    total: allSpaces.length,
    available: allSpaces.filter(s => s.status === 'available').length,
    occupied: allSpaces.filter(s => s.status === 'occupied').length,
    twoWheeler: allSpaces.filter(s => s.vehicleType === '2W').length,
    fourWheeler: allSpaces.filter(s => s.vehicleType === '4W').length,
  };

  const selectedAreaData = areas.find(area => area._id === selectedArea);

  return (
    <Box sx={{ 
      p: 3,
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(20px)',
      borderRadius: '24px',
      margin: '20px',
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
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight="bold" sx={{
          background: 'linear-gradient(135deg, #1e3a8a, #2563EB, #06b6d4, #10b981)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          🚗 Smart Parking Grid
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Select Parking Area</InputLabel>
            <Select
              value={selectedArea}
              label="Select Parking Area"
              onChange={(e) => setSelectedArea(e.target.value)}
            >
              {areas.map((area) => (
                <MenuItem key={area._id} value={area._id}>
                  {area.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <IconButton onClick={refreshSpaces} disabled={loading}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {selectedAreaData && (
        <Card sx={{ 
          mb: 3,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
          backdropFilter: 'blur(15px)',
          borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.3)',
          boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, #2563EB 0%, #06b6d4 50%, #10b981 100%)',
          }
        }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom sx={{
              fontWeight: 700,
              color: '#1e3a8a',
              mb: 1
            }}>
              📍 {selectedAreaData.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, fontSize: '1.1rem' }}>
              {selectedAreaData.location}
            </Typography>
            
            {/* Statistics */}
            <Grid container spacing={3}>
              <Grid item xs={6} sm={3}>
                <Box sx={{ 
                  textAlign: 'center',
                  p: 2,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(59, 130, 246, 0.05))',
                  border: '1px solid rgba(37, 99, 235, 0.2)'
                }}>
                  <Typography variant="h3" sx={{ 
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #2563EB, #3b82f6)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Total Spaces</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ 
                  textAlign: 'center',
                  p: 2,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(34, 197, 94, 0.05))',
                  border: '1px solid rgba(16, 185, 129, 0.2)'
                }}>
                  <Typography variant="h3" sx={{ 
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #10b981, #22c55e)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {stats.available}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Available</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ 
                  textAlign: 'center',
                  p: 2,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(248, 113, 113, 0.05))',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }}>
                  <Typography variant="h3" sx={{ 
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #ef4444, #f87171)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {stats.occupied}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Occupied</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ 
                  textAlign: 'center',
                  p: 2,
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(14, 165, 233, 0.05))',
                  border: '1px solid rgba(6, 182, 212, 0.2)'
                }}>
                  <Typography variant="h3" sx={{ 
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #06b6d4, #0ea5e9)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}>
                    {stats.total > 0 ? Math.round((stats.occupied / stats.total) * 100) : 0}%
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="text.secondary">Occupancy</Typography>
                </Box>
              </Grid>
            </Grid>

            {/* Tags */}
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
              <Typography variant="body2" sx={{ mr: 1 }}>Tags:</Typography>
              <Chip 
                label="Available" 
                size="small" 
                sx={{ bgcolor: '#4caf50', color: 'white' }}
                icon={<CheckCircle />}
              />
              <Chip 
                label="Occupied" 
                size="small" 
                sx={{ bgcolor: '#f44336', color: 'white' }}
                icon={<Cancel />}
              />
              <Chip 
                label="2-Wheeler" 
                size="small" 
                sx={{ bgcolor: '#1976d2', color: 'white' }}
                icon={<TwoWheeler />}
              />
              <Chip 
                label="4-Wheeler" 
                size="small" 
                sx={{ bgcolor: '#1976d2', color: 'white' }}
                icon={<DirectionsCar />}
              />
            </Box>
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Parking Spaces Grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading parking spaces...
          </Typography>
        </Box>
      ) : Object.keys(spacesBySection).length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <LocalParking sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No parking spaces found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please select a different area or add spaces to this area
          </Typography>
        </Paper>
      ) : (
        Object.entries(spacesBySection).map(([sectionKey, spaces]) => (
          <Box key={sectionKey} sx={{ mb: 4 }}>
            <Typography variant="h5" gutterBottom sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1.5,
              color: '#1e3a8a',
              fontWeight: 700,
              mb: 3,
              p: 2,
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(16, 185, 129, 0.1))',
              borderRadius: '16px',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(37, 99, 235, 0.2)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}>
              <LocalParking sx={{ 
                fontSize: 28, 
                color: '#2563EB',
                filter: 'drop-shadow(0 2px 4px rgba(37, 99, 235, 0.3))'
              }} />
              {sectionKey}
            </Typography>
            <Grid container spacing={1}>
              {spaces.map((space) => (
                <Grid item xs={6} sm={4} md={3} lg={2} xl={1.5} key={space._id}>
                  <Tooltip 
                    title={
                      <Box>
                        <Typography variant="body2">Space: {space.number}</Typography>
                        <Typography variant="body2">Status: {space.status}</Typography>
                        <Typography variant="body2">Type: {space.vehicleType}</Typography>
                        {space.status === 'occupied' && (
                          <Typography variant="body2">Rate: ₹{space.pricePerHour}/hr</Typography>
                        )}
                      </Box>
                    }
                  >
                    <Card
                      sx={{
                        height: 90,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        bgcolor: getSpaceStatusColor(space),
                        color: 'white',
                        border: '2px solid rgba(255,255,255,0.3)',
                        cursor: 'default',
                        borderRadius: '16px',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.05) 100%)',
                          borderRadius: 'inherit',
                        },
                        '&::after': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '2px',
                          background: 'rgba(255,255,255,0.4)',
                          borderRadius: '16px 16px 0 0',
                        },
                        boxShadow: `
                          0 8px 25px rgba(0,0,0,0.15),
                          inset 0 1px 0 rgba(255,255,255,0.3),
                          0 0 0 1px rgba(255,255,255,0.1)
                        `,
                        '&:hover': {
                          transform: 'translateY(-4px) scale(1.02)',
                          boxShadow: `
                            0 12px 35px rgba(0,0,0,0.2),
                            inset 0 1px 0 rgba(255,255,255,0.4),
                            0 0 0 1px rgba(255,255,255,0.2)
                          `,
                          '&::before': {
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.1) 100%)',
                          }
                        }
                      }}
                    >
                      <CardContent sx={{ 
                        textAlign: 'center', 
                        p: 1.5, 
                        '&:last-child': { pb: 1.5 },
                        position: 'relative',
                        zIndex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.5
                      }}>
                        <Box sx={{ 
                          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                          fontSize: '1.5rem',
                          color: '#000'
                        }}>
                          {getSpaceIcon(space)}
                        </Box>
                        <Typography variant="body1" fontWeight="bold" sx={{ 
                          color: '#000',
                          textShadow: '0 1px 2px rgba(255,255,255,0.8)',
                          fontSize: '0.9rem',
                          letterSpacing: '0.5px'
                        }}>
                          {space.number}
                        </Typography>
                        {space.status === 'occupied' && (
                          <Person sx={{ 
                            fontSize: 16, 
                            color: '#000',
                            filter: 'drop-shadow(0 1px 2px rgba(255,255,255,0.8))',
                            animation: 'pulse 2s infinite'
                          }} />
                        )}
                      </CardContent>
                    </Card>
                  </Tooltip>
                </Grid>
              ))}
            </Grid>
          </Box>
        ))
      )}
    </Box>
  );
};

export default ParkingGrid;
