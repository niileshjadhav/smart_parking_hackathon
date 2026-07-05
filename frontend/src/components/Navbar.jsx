import React from 'react'
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Chip,
  useTheme,
  alpha,
} from '@mui/material'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { DirectionsCar, Person, AdminPanelSettings, Dashboard } from '@mui/icons-material'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const theme = useTheme()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <AppBar 
      position="static" 
      elevation={0}
      sx={{
        background: 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${alpha('#E2E8F0', 0.2)}`,
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 2,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'scale(1.02)',
            }
          }}
          onClick={() => navigate('/')}
        >
          <Box
            sx={{
              p: 1,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
            }}
          >
            <DirectionsCar sx={{ color: '#FFFFFF', fontSize: '1.8rem' }} />
          </Box>
          <Box>
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                fontWeight: 700,
                background: 'linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: '1.4rem',
                letterSpacing: '-0.025em'
              }}
            >
              Smart Parking
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: alpha('#FFFFFF', 0.7),
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.1em'
              }}
            >
              INTELLIGENT SOLUTIONS
            </Typography>
          </Box>
        </Box>
        
        <Box sx={{ flexGrow: 1 }} />
        
        {user ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  fontSize: '1.1rem',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)',
                }}
              >
                {user.username.charAt(0).toUpperCase()}
              </Box>
              <Box>
                <Typography 
                  variant="body2" 
                  sx={{ 
                    color: '#FFFFFF',
                    fontWeight: 600,
                    fontSize: '0.95rem'
                  }}
                >
                  {user.username}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: alpha('#FFFFFF', 0.7),
                    fontSize: '0.75rem'
                  }}
                >
                  Welcome back!
                </Typography>
              </Box>
            </Box>
            
            <Chip 
              label={user.role === 'admin' ? 'Administrator' : 'User'} 
              icon={user.role === 'admin' ? <AdminPanelSettings /> : <Person />}
              sx={{
                background: user.role === 'admin' 
                  ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' 
                  : 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8rem',
                height: 32,
                boxShadow: user.role === 'admin'
                  ? '0 4px 12px rgba(239, 68, 68, 0.3)'
                  : '0 4px 12px rgba(59, 130, 246, 0.3)',
                '& .MuiChip-icon': {
                  color: '#FFFFFF',
                },
              }}
              size="small"
            />
            
            <Button 
              startIcon={<Dashboard />}
              sx={{
                color: '#FFFFFF',
                fontWeight: 600,
                borderRadius: '10px',
                px: 2,
                py: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: alpha('#FFFFFF', 0.1),
                  transform: 'translateY(-1px)',
                },
              }}
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </Button>
            
            <Button 
              sx={{
                color: '#FFFFFF',
                fontWeight: 600,
                borderRadius: '10px',
                px: 2,
                py: 1,
                border: `1px solid ${alpha('#FFFFFF', 0.3)}`,
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: alpha('#FFFFFF', 0.1),
                  borderColor: alpha('#FFFFFF', 0.5),
                  transform: 'translateY(-1px)',
                },
              }}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              sx={{
                color: '#FFFFFF',
                fontWeight: 600,
                borderRadius: '10px',
                px: 3,
                py: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: alpha('#FFFFFF', 0.1),
                  transform: 'translateY(-1px)',
                },
              }}
              onClick={() => navigate('/register')}
            >
              Sign Up
            </Button>
            <Button 
              variant="contained"
              sx={{
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                fontWeight: 600,
                borderRadius: '10px',
                px: 3,
                py: 1,
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 6px 16px rgba(37, 99, 235, 0.4)',
                },
              }}
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  )
}

export default Navbar
