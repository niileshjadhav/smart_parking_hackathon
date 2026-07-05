import React from 'react'
import { Box, Typography, Container } from '@mui/material'

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: (theme) => theme.palette.grey[200],
        py: 2,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" color="text.secondary" align="center">
          © 2025 Smart Parking System. All rights reserved.
        </Typography>
      </Container>
    </Box>
  )
}

export default Footer
