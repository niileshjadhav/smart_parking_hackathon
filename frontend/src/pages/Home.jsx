import React from 'react'
import {
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Container,
  alpha,
  useTheme,
} from '@mui/material'
import { 
  DirectionsCar, 
  Schedule, 
  Security, 
  Analytics,
  LocationOn,
  Payment,
  CheckCircle,
  ArrowForward,
  Smartphone,
  TrendingUp,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Home = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const theme = useTheme()

  const features = [
    {
      icon: <DirectionsCar />,
      title: 'Real-time Tracking',
      description: 'Monitor parking space availability in real-time with live updates and instant notifications',
      color: theme.palette.primary.main,
    },
    {
      icon: <Schedule />,
      title: '24/7 Availability',
      description: 'Access parking management system anytime, anywhere with round-the-clock support',
      color: theme.palette.secondary.main,
    },
    {
      icon: <Security />,
      title: 'Secure Payments',
      description: 'Safe and encrypted payment processing with multiple payment options and fraud protection',
      color: theme.palette.warning.main,
    },
    {
      icon: <Analytics />,
      title: 'Smart Analytics',
      description: 'Advanced reporting and analytics for better decision making and performance insights',
      color: theme.palette.info.main,
    },
    {
      icon: <LocationOn />,
      title: 'Multiple Locations',
      description: 'Manage parking across multiple areas and zones efficiently with centralized control',
      color: theme.palette.error.main,
    },
    {
      icon: <Payment />,
      title: 'Flexible Billing',
      description: 'Multiple payment options with automated billing system and transparent pricing',
      color: theme.palette.success.main,
    },
  ]

  const stats = [
    { number: '10,000+', label: 'Happy Users' },
    { number: '500+', label: 'Parking Areas' },
    { number: '99.9%', label: 'Uptime' },
    { number: '24/7', label: 'Support' },
  ]

  return (
    <Box sx={{ minHeight: '90vh' }}>
      {/* Hero Section */}
      <Container maxWidth="lg">
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 8,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
            borderRadius: '24px',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${alpha('#FFFFFF', 0.2)}`,
            mb: 8,
            position: 'relative',
            overflow: 'hidden',
          }}
          className="slide-in-up"
        >
          {/* Background decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563EB20 0%, #10B98120 100%)',
              filter: 'blur(60px)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -30,
              left: -30,
              width: 150,
              height: 150,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F59E0B20 0%, #EF444420 100%)',
              filter: 'blur(40px)',
            }}
          />

          <Box 
            sx={{
              mb: 3,
              display: 'flex',
              justifyContent: 'center',
              position: 'relative',
              zIndex: 2,
            }}
          >
            <Box
              sx={{
                p: 3,
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 32px rgba(37, 99, 235, 0.3)',
                animation: 'pulse 2s infinite',
              }}
            >
              <DirectionsCar sx={{ fontSize: '4rem', color: '#FFFFFF' }} />
            </Box>
          </Box>
          
          <Typography 
            variant="h1" 
            component="h1" 
            gutterBottom
            sx={{
              background: 'linear-gradient(135deg, #1E293B 0%, #475569 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 800,
              mb: 2,
              position: 'relative',
              zIndex: 2,
            }}
          >
            Smart Parking
          </Typography>
          
          <Typography 
            variant="h2" 
            component="h2" 
            gutterBottom
            sx={{
              background: 'linear-gradient(135deg, #2563EB 0%, #10B981 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 700,
              mb: 3,
              position: 'relative',
              zIndex: 2,
            }}
          >
            Revolution
          </Typography>
          
          <Typography 
            variant="h5" 
            color="text.secondary" 
            paragraph
            sx={{
              maxWidth: '700px',
              mx: 'auto',
              mb: 4,
              lineHeight: 1.6,
              fontWeight: 500,
              position: 'relative',
              zIndex: 2,
            }}
          >
            Experience the future of parking management with real-time availability tracking, 
            intelligent analytics, seamless payment integration, and cutting-edge technology
          </Typography>

          <Box 
            sx={{ 
              display: 'flex', 
              gap: 2, 
              justifyContent: 'center', 
              flexWrap: 'wrap',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {user ? (
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForward />}
                onClick={() => navigate('/dashboard')}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                  boxShadow: '0 8px 25px rgba(37, 99, 235, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 35px rgba(37, 99, 235, 0.4)',
                  },
                }}
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/login')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                    boxShadow: '0 8px 25px rgba(37, 99, 235, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 35px rgba(37, 99, 235, 0.4)',
                    },
                  }}
                >
                  Get Started
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<Smartphone />}
                  onClick={() => navigate('/register')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    borderWidth: '2px',
                    '&:hover': {
                      borderWidth: '2px',
                      background: alpha(theme.palette.primary.main, 0.04),
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Sign Up Free
                </Button>
              </>
            )}
          </Box>
        </Box>

        {/* Stats Section */}
        <Grid container spacing={3} sx={{ mb: 8 }}>
          {stats.map((stat, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Card
                sx={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,250,252,0.9) 100%)',
                  backdropFilter: 'blur(12px)',
                  border: `1px solid ${alpha('#E2E8F0', 0.8)}`,
                  textAlign: 'center',
                  py: 3,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                  },
                }}
              >
                <Typography
                  variant="h3"
                  sx={{
                    background: 'linear-gradient(135deg, #2563EB 0%, #10B981 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontWeight: 800,
                    mb: 1,
                  }}
                >
                  {stat.number}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontWeight: 600, letterSpacing: '0.05em' }}
                >
                  {stat.label}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            textAlign="center"
            gutterBottom
            sx={{
              mb: 2,
              fontWeight: 700,
              color: theme.palette.text.primary,
            }}
          >
            Why Choose Smart Parking?
          </Typography>
          
          <Typography
            variant="h6"
            textAlign="center"
            color="text.secondary"
            sx={{
              mb: 6,
              maxWidth: '600px',
              mx: 'auto',
              fontWeight: 500,
            }}
          >
            Discover the powerful features that make our parking management system 
            the preferred choice for thousands of users worldwide
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  className="metric-card slide-in-up"
                  sx={{
                    height: '100%',
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.95) 100%)',
                    backdropFilter: 'blur(12px)',
                    border: `1px solid ${alpha('#E2E8F0', 0.8)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                      '& .feature-icon': {
                        transform: 'scale(1.1) rotate(5deg)',
                      },
                    },
                  }}
                >
                  <CardContent sx={{ p: 3, textAlign: 'center' }}>
                    <Box
                      className="feature-icon"
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '20px',
                        background: `linear-gradient(135deg, ${feature.color} 0%, ${alpha(feature.color, 0.8)} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mx: 'auto',
                        mb: 3,
                        boxShadow: `0 8px 25px ${alpha(feature.color, 0.3)}`,
                        transition: 'all 0.3s ease',
                        '& svg': {
                          fontSize: '2.5rem',
                          color: '#FFFFFF',
                        },
                      }}
                    >
                      {feature.icon}
                    </Box>
                    
                    <Typography
                      variant="h6"
                      gutterBottom
                      sx={{
                        fontWeight: 700,
                        color: theme.palette.text.primary,
                        mb: 2,
                      }}
                    >
                      {feature.title}
                    </Typography>
                    
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.6,
                        fontWeight: 500,
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* How It Works Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            textAlign="center"
            gutterBottom
            sx={{
              mb: 6,
              fontWeight: 700,
              color: theme.palette.text.primary,
            }}
          >
            How It Works
          </Typography>

          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 25px rgba(16, 185, 129, 0.3)',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                  }}
                >
                  1
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                  Find & Book
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Search for available parking spots in real-time and book instantly
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 25px rgba(37, 99, 235, 0.3)',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                  }}
                >
                  2
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                  Park & Enjoy
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Navigate to your spot and park with confidence using our guidance system
                </Typography>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Box sx={{ textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 100,
                    height: 100,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 25px rgba(245, 158, 11, 0.3)',
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                  }}
                >
                  3
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>
                  Pay & Go
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Seamless payment processing when you're ready to leave
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Call to Action */}
        {!user && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              borderRadius: '24px',
              color: '#FFFFFF',
              boxShadow: '0 20px 40px rgba(37, 99, 235, 0.3)',
              position: 'relative',
              overflow: 'hidden',
            }}
            className="slide-in-up"
          >
            {/* Background decoration */}
            <Box
              sx={{
                position: 'absolute',
                top: -100,
                right: -100,
                width: 300,
                height: 300,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)',
                filter: 'blur(80px)',
              }}
            />
            
            <Box sx={{ position: 'relative', zIndex: 2 }}>
              <CheckCircle sx={{ fontSize: '4rem', mb: 3, opacity: 0.9 }} />
              <Typography variant="h3" gutterBottom sx={{ fontWeight: 800, mb: 2 }}>
                Ready to Get Started?
              </Typography>
              <Typography variant="h6" paragraph sx={{ opacity: 0.9, mb: 4, maxWidth: '600px', mx: 'auto' }}>
                Join thousands of users who trust our smart parking solutions. 
                Start your free trial today and experience the future of parking management.
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForward />}
                  onClick={() => navigate('/register')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    background: '#FFFFFF',
                    color: theme.palette.primary.main,
                    fontWeight: 700,
                    '&:hover': {
                      background: alpha('#FFFFFF', 0.95),
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 35px rgba(255, 255, 255, 0.3)',
                    },
                  }}
                >
                  Start Your Free Trial
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<TrendingUp />}
                  onClick={() => navigate('/login')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    color: '#FFFFFF',
                    borderColor: alpha('#FFFFFF', 0.5),
                    borderWidth: '2px',
                    '&:hover': {
                      borderColor: '#FFFFFF',
                      borderWidth: '2px',
                      background: alpha('#FFFFFF', 0.1),
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  View Demo
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </Container>
    </Box>
  )
}

export default Home
