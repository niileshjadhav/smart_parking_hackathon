import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Chip,
  Button,
  TablePagination,
} from '@mui/material'
import {
  Receipt,
  CreditCard,
  AccountBalanceWallet,
  Money,
  Refresh,
  GetApp,
  PictureAsPdf,
  TableChart,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { parkingAPI } from '../services/parkingService'
import { exportBillingHistoryToCSV, exportBillingHistoryToPDF } from '../utils/exportUtils'

const BillingHistory = () => {
  const { user } = useAuth()
  const [billingHistory, setBillingHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    totalAmount: 0,
    totalTransactions: 0,
    averageAmount: 0
  })
  // Pagination states
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(5)

  // Helper function to truncate IDs
  const truncateId = (id, maxLength = 8) => {
    if (!id) return 'N/A'
    if (id.length <= maxLength) return id
    return id.substring(0, maxLength) + '...'
  }

  useEffect(() => {
    loadBillingHistory()
  }, [user])

  const loadBillingHistory = async () => {
    if (!user) {
      setBillingHistory([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')
      
      // Fetch billing history from backend API
      const response = await parkingAPI.getUserBillingHistory()
      
      setBillingHistory(response.billingHistory || [])
      setStats(response.stats || { totalAmount: 0, totalTransactions: 0, averageAmount: 0 })
    } catch (error) {
      setError(`Failed to load billing history: ${error.message}`)
      setBillingHistory([])
    } finally {
      setLoading(false)
    }
  }

  const getPaymentMethodIcon = (method) => {
    switch (method?.toLowerCase()) {
      case 'credit_card':
      case 'card':
        return <CreditCard />
      case 'wallet':
      case 'digital_wallet':
        return <AccountBalanceWallet />
      case 'cash':
        return <Money />
      default:
        return <Receipt />
    }
  }

  const getPaymentMethodColor = (method) => {
    switch (method?.toLowerCase()) {
      case 'credit_card':
      case 'card':
        return 'primary'
      case 'wallet':
      case 'digital_wallet':
        return 'success'
      case 'cash':
        return 'warning'
      default:
        return 'default'
    }
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
        return 'success'
      case 'pending':
        return 'warning'
      case 'failed':
        return 'error'
      default:
        return 'default'
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    }
  }

  // Pagination handlers
  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  // Get paginated data
  const paginatedBillingHistory = Array.isArray(billingHistory) ? billingHistory.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  ) : []

  const handleExportCSV = () => {
    const success = exportBillingHistoryToCSV(billingHistory, 'billing_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ CSV export successful')
    } else {
      // You can add an error notification here
      console.error('❌ CSV export failed')
    }
  }

  const handleExportPDF = () => {
    const success = exportBillingHistoryToPDF(billingHistory, stats, 'billing_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ PDF export successful')
    } else {
      // You can add an error notification here
      console.error('❌ PDF export failed')
    }
  }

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
          <Receipt />
          Billing History
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={handleExportCSV}
            disabled={loading || billingHistory.length === 0}
            startIcon={<TableChart />}
            size="small"
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            onClick={handleExportPDF}
            disabled={loading || billingHistory.length === 0}
            startIcon={<PictureAsPdf />}
            size="small"
          >
            Export PDF
          </Button>
          <Button
            variant="outlined"
            onClick={loadBillingHistory}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <Refresh />}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
        </Box>
      </Box>

      {/* Loading State */}
      {loading && !billingHistory.length && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={60} />
          <Typography variant="h6" sx={{ ml: 2 }}>
            Loading billing history...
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
      {(!loading || billingHistory.length > 0) && (
        <>
          {/* Summary Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Receipt sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4" color="primary.main">
                    {stats.totalTransactions}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Transactions
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Money sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h4" color="success.main">
                    ₹{stats.totalAmount.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Amount
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <CreditCard sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                  <Typography variant="h4" color="info.main">
                    ₹{stats.averageAmount.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Average Amount
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Billing History Table */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Transaction History
                </Typography>
                {billingHistory.length > 0 && (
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
              
              {billingHistory.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Receipt sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No transactions found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Your payment history will appear here!
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Transaction ID</TableCell>
                        <TableCell>Booking ID</TableCell>
                        <TableCell>Area</TableCell>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Date & Time</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Payment Method</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedBillingHistory.map((transaction) => {
                        const { date, time } = formatDate(transaction.paidAt || transaction.createdAt)
                        return (
                          <TableRow key={transaction.transactionId || transaction._id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold" title={transaction.transactionId}>
                                {truncateId(transaction.transactionId)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" title={transaction.bookingId}>
                                {truncateId(transaction.bookingId)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {transaction.areaName}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {transaction.vehicleNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {transaction.vehicleType}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {date}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {time}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold" color="success.main">
                                ₹{transaction.amount.toFixed(2)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={transaction.paymentMethod}
                                color={getPaymentMethodColor(transaction.paymentMethod)}
                                icon={getPaymentMethodIcon(transaction.paymentMethod)}
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={transaction.status}
                                color={getStatusColor(transaction.status)}
                                size="small"
                              />
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    component="div"
                    count={Array.isArray(billingHistory) ? billingHistory.length : 0}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Transactions per page:"
                    labelDisplayedRows={({ from, to, count }) =>
                      `${from}–${to} of ${count !== -1 ? count : `more than ${to}`} transactions`
                    }
                  />
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  )
}

export default BillingHistory
