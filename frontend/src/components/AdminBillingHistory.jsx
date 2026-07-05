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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  TablePagination,
  Tabs,
  Tab,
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
  Receipt,
  CreditCard,
  AccountBalanceWallet,
  Money,
  Refresh,
  TrendingUp,
  BarChart,
  GetApp,
  PictureAsPdf,
  TableChart,
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import { parkingAPI } from '../services/parkingService'
import { exportAdminBillingHistoryToCSV, exportAdminBillingHistoryToPDF } from '../utils/exportUtils'

const AdminBillingHistory = () => {
  const { user } = useAuth()
  const [billingHistory, setBillingHistory] = useState([])
  const [billingStats, setBillingStats] = useState({
    totalRevenue: 0,
    totalTransactions: 0,
    averageTransactionAmount: 0,
    monthlyRevenue: [],
    paymentMethodBreakdown: {},
    areaPerformance: {}
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterPaymentMethod, setFilterPaymentMethod] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPaymentStatus, setFilterPaymentStatus] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  // Pagination states
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(5)
  // Tab state
  const [tabValue, setTabValue] = useState(0)

  useEffect(() => {
    loadBillingData()
  }, [])

  const loadBillingData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch both billing history and stats
      const [historyResponse, statsResponse] = await Promise.all([
        parkingAPI.getAllBillingHistory(),
        parkingAPI.getBillingStats()
      ])
            
      setBillingHistory(historyResponse.billingHistory)
      setBillingStats(statsResponse)
    } catch (error) {
      setError(`Failed to load billing data: ${error.message}`)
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

  const truncateId = (id, maxLength = 8) => {
    if (!id) return 'N/A'
    if (id.length <= maxLength) return id
    return id.substring(0, maxLength) + '...'
  }

  const filteredTransactions = billingHistory.filter((transaction) => {
    const matchesPaymentMethod = filterPaymentMethod === 'all' || 
      transaction.paymentMethod?.toLowerCase() === filterPaymentMethod.toLowerCase()
    
    const matchesStatus = filterStatus === 'all' || 
      transaction.status?.toLowerCase() === filterStatus.toLowerCase()
    
    const matchesPaymentStatus = filterPaymentStatus === 'all' || 
      transaction.paymentStatus?.toLowerCase() === filterPaymentStatus.toLowerCase()
    
    const matchesSearch = !searchQuery || 
      transaction.transactionId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.bookingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.vehicleNumber?.toLowerCase().includes(searchQuery.toLowerCase())
    
    return matchesPaymentMethod && matchesStatus && matchesPaymentStatus && matchesSearch
  })

  // Get unique payment methods for filter
  const paymentMethods = [...new Set(billingHistory.map(t => t.paymentMethod).filter(Boolean))]
  
  // Get unique payment statuses for filter
  const paymentStatuses = [...new Set(billingHistory.map(t => t.paymentStatus).filter(Boolean))]

  // Chart data preparation
  const monthlyRevenueChartData = {
    labels: billingStats.monthlyRevenue?.slice(-6).map(m => m.month) || [],
    datasets: [
      {
        label: 'Monthly Revenue (₹)',
        data: billingStats.monthlyRevenue?.slice(-6).map(m => m.revenue) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        fill: true,
      }
    ]
  }

  const paymentMethodChartData = {
    labels: Object.keys(billingStats.paymentMethodBreakdown || {}),
    datasets: [
      {
        label: 'Payment Method Distribution',
        data: Object.values(billingStats.paymentMethodBreakdown || {}).map(d => d.totalAmount),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
        ],
        borderWidth: 2,
      }
    ]
  }

  const transactionTrendChartData = {
    labels: billingStats.monthlyRevenue?.slice(-6).map(m => m.month) || [],
    datasets: [
      {
        label: 'Transaction Count',
        data: billingStats.monthlyRevenue?.slice(-6).map(m => m.transactionCount || 0) || [],
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 2,
        tension: 0.4,
      }
    ]
  }

  // Area Performance Charts Data
  const areaRevenueData = billingHistory.reduce((acc, transaction) => {
    const area = transaction.areaName || 'Unknown Area'
    if (!acc[area]) {
      acc[area] = {
        revenue: 0,
        transactions: 0,
        avgAmount: 0
      }
    }
    acc[area].revenue += transaction.amount || transaction.totalAmount || 0
    acc[area].transactions += 1
    acc[area].avgAmount = acc[area].revenue / acc[area].transactions
    return acc
  }, {})

  const topAreas = Object.entries(areaRevenueData)
    .sort(([, a], [, b]) => b.revenue - a.revenue)
    .slice(0, 10)

  // Area Revenue Distribution Pie Chart
  const areaRevenuePieData = {
    labels: topAreas.slice(0, 5).map(([area]) => area),
    datasets: [
      {
        label: 'Revenue Distribution',
        data: topAreas.slice(0, 5).map(([, data]) => data.revenue),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 2,
      }
    ]
  }

  const areaRevenueChartData = {
    labels: topAreas.map(([area]) => area),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: topAreas.map(([, data]) => data.revenue),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)',
          'rgba(199, 199, 199, 0.8)',
          'rgba(83, 102, 255, 0.8)',
          'rgba(255, 99, 255, 0.8)',
          'rgba(99, 255, 132, 0.8)',
        ],
        borderWidth: 2,
      }
    ]
  }

  const areaTransactionChartData = {
    labels: topAreas.map(([area]) => area),
    datasets: [
      {
        label: 'Total Transactions',
        data: topAreas.map(([, data]) => data.transactions),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
      }
    ]
  }

  const areaAvgAmountChartData = {
    labels: topAreas.map(([area]) => area),
    datasets: [
      {
        label: 'Average Amount (₹)',
        data: topAreas.map(([, data]) => data.avgAmount),
        backgroundColor: 'rgba(255, 205, 86, 0.6)',
        borderColor: 'rgba(255, 205, 86, 1)',
        borderWidth: 2,
      }
    ]
  }

  // Area Performance Comparison Chart (Multiple metrics)
  const areaComparisonChartData = {
    labels: topAreas.slice(0, 5).map(([area]) => area),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: topAreas.slice(0, 5).map(([, data]) => data.revenue),
        backgroundColor: 'rgba(255, 99, 132, 0.6)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2,
        yAxisID: 'y',
      },
      {
        label: 'Transactions',
        data: topAreas.slice(0, 5).map(([, data]) => data.transactions),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        yAxisID: 'y1',
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  }

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
      },
      title: {
        display: false,
      },
    },
  }

  // Enhanced chart options for area performance
  const areaComparisonOptions = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Areas'
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Revenue (₹)'
        },
        ticks: {
          callback: function(value) {
            return '₹' + value.toLocaleString();
          }
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Transactions'
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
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
  const paginatedTransactions = filteredTransactions.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  )

  // Tab change handler
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue)
  }

  const handleExportCSV = () => {
    const success = exportAdminBillingHistoryToCSV(filteredTransactions, 'admin_billing_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ CSV export successful')
    } else {
      // You can add an error notification here
      console.error('❌ CSV export failed')
    }
  }

  const handleExportPDF = () => {
    const success = exportAdminBillingHistoryToPDF(filteredTransactions, billingStats, 'admin_billing_history')
    if (success) {
      // You can add a success notification here
      console.log('✅ PDF export successful')
    } else {
      // You can add an error notification here
      console.error('❌ PDF export failed')
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Receipt />
          Admin Billing Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            onClick={handleExportCSV}
            disabled={loading || filteredTransactions.length === 0}
            startIcon={<TableChart />}
            size="small"
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            onClick={handleExportPDF}
            disabled={loading || filteredTransactions.length === 0}
            startIcon={<PictureAsPdf />}
            size="small"
          >
            Export PDF
          </Button>
          <Button
            variant="outlined"
            onClick={loadBillingData}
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
            Loading billing data...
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
          {/* Summary Statistics */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={3}>
              <Card sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(15px)',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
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
                  borderRadius: '20px 20px 0 0',
                }
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <TrendingUp sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                  <Typography variant="h4" color="success.main">
                    ₹{billingStats.totalRevenue?.toFixed(2) || '0.00'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Revenue
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(15px)',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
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
                  borderRadius: '20px 20px 0 0',
                }
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Receipt sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4" color="primary.main">
                    {billingStats.totalTransactions || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Transactions
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(15px)',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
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
                  borderRadius: '20px 20px 0 0',
                }
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <BarChart sx={{ fontSize: 40, color: 'info.main', mb: 1 }} />
                  <Typography variant="h4" color="info.main">
                    ₹{billingStats.averageTransactionAmount?.toFixed(2) || '0.00'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Average Transaction
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={3}>
              <Card sx={{
                background: 'rgba(255, 255, 255, 0.9)',
                backdropFilter: 'blur(15px)',
                borderRadius: '20px',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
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
                  borderRadius: '20px 20px 0 0',
                }
              }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Money sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                  <Typography variant="h4" color="warning.main">
                    {Object.keys(billingStats.paymentMethodBreakdown || {}).length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Payment Methods
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Tabs */}
          <Box sx={{ mb: 3 }}>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange}
              sx={{
                borderBottom: 1,
                borderColor: 'divider',
                '& .MuiTab-root': {
                  minWidth: 120,
                  fontWeight: 600,
                },
              }}
            >
              <Tab 
                label="Analytics" 
                icon={<BarChart />}
                iconPosition="start"
                sx={{ textTransform: 'none' }}
              />
              <Tab 
                label="Transaction History" 
                icon={<Receipt />}
                iconPosition="start"
                sx={{ textTransform: 'none' }}
              />
            </Tabs>
          </Box>

          {/* Tab Content - Analytics Tab */}
          {tabValue === 0 && (
            <Box>
              {/* Payment Method Breakdown */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Payment Method Distribution
                  </Typography>
                  {Object.keys(billingStats.paymentMethodBreakdown || {}).length > 0 ? (
                    <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
                      <Doughnut data={paymentMethodChartData} options={doughnutOptions} />
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No payment method data available
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Monthly Revenue Trend
                  </Typography>
                  {billingStats.monthlyRevenue && billingStats.monthlyRevenue.length > 0 ? (
                    <Box sx={{ height: 300 }}>
                      <Line data={monthlyRevenueChartData} options={chartOptions} />
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No monthly data available
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Area Performance Analytics */}
          <Typography variant="h5" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
            <BarChart />
            Area Performance Analytics
          </Typography>
          
          {/* First row of area charts */}
          <Grid container spacing={3} sx={{ mb: 4 }}>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Area Revenue Distribution
                  </Typography>
                  {topAreas.length > 0 ? (
                    <Box sx={{ height: 350, display: 'flex', justifyContent: 'center' }}>
                      <Doughnut data={areaRevenuePieData} options={{
                        ...doughnutOptions,
                        plugins: {
                          ...doughnutOptions.plugins,
                          tooltip: {
                            callbacks: {
                              label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ₹${value.toLocaleString()} (${percentage}%)`;
                              }
                            }
                          }
                        }
                      }} />
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No area revenue data available
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Average Transaction Amount by Area
                  </Typography>
                  {topAreas.length > 0 ? (
                    <Box sx={{ height: 350 }}>
                      <Line data={areaAvgAmountChartData} options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: {
                            display: false,
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            ticks: {
                              callback: function(value) {
                                return '₹' + value.toFixed(0);
                              }
                            }
                          },
                        },
                      }} />
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No average amount data available
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

          </Grid>

          </Box>
          )}

          {/* Tab Content - Transaction History Tab */}
          {tabValue === 1 && (
            <Box>
              {/* Filters */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Search transactions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    size="small"
                    placeholder="Transaction ID, Booking ID, User, Vehicle..."
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      value={filterPaymentMethod}
                      label="Payment Method"
                      onChange={(e) => setFilterPaymentMethod(e.target.value)}
                    >
                      <MenuItem value="all">All Methods</MenuItem>
                      {paymentMethods.map(method => (
                        <MenuItem key={method} value={method}>{method}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Booking Status</InputLabel>
                    <Select
                      value={filterStatus}
                      label="Booking Status"
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <MenuItem value="all">All Status</MenuItem>
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="completed">Completed</MenuItem>
                      <MenuItem value="cancelled">Cancelled</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Payment Status</InputLabel>
                    <Select
                      value={filterPaymentStatus}
                      label="Payment Status"
                      onChange={(e) => setFilterPaymentStatus(e.target.value)}
                    >
                      <MenuItem value="all">All Payment Status</MenuItem>
                      {paymentStatuses.map(status => (
                        <MenuItem key={status} value={status}>{status}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={2}>
                  <Typography variant="body2" color="text.secondary">
                    Showing {filteredTransactions.length} of {billingHistory.length} transactions
                  </Typography>
                </Grid>
                <Grid item xs={12} md={1}>
                  <Button
                    variant="contained"
                    onClick={handleExportCSV}
                    disabled={loading || filteredTransactions.length === 0}
                    startIcon={<TableChart />}
                    size="small"
                    fullWidth
                  >
                    CSV
                  </Button>
                </Grid>
                <Grid item xs={12} md={1}>
                  <Button
                    variant="contained"
                    color="secondary"
                    onClick={handleExportPDF}
                    disabled={loading || filteredTransactions.length === 0}
                    startIcon={<PictureAsPdf />}
                    size="small"
                    fullWidth
                  >
                    PDF
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Billing History Table */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  All Transactions
                </Typography>
                {filteredTransactions.length > 0 && (
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      onClick={handleExportCSV}
                      startIcon={<TableChart />}
                      size="small"
                    >
                      Export CSV ({filteredTransactions.length} records)
                    </Button>
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={handleExportPDF}
                      startIcon={<PictureAsPdf />}
                      size="small"
                    >
                      Export PDF ({filteredTransactions.length} records)
                    </Button>
                  </Box>
                )}
              </Box>
              
              {filteredTransactions.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Receipt sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No transactions found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try adjusting your filters or search terms
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Transaction ID</TableCell>
                        <TableCell>User</TableCell>
                        <TableCell>Booking ID</TableCell>
                        <TableCell>Area</TableCell>
                        <TableCell>Vehicle</TableCell>
                        <TableCell>Date & Time</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Payment Method</TableCell>
                        <TableCell>Booking Status</TableCell>
                        <TableCell>Payment Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paginatedTransactions.map((transaction) => {
                        const { date, time } = formatDate(transaction.paidAt || transaction.createdAt)
                        return (
                          <TableRow key={transaction.transactionId || transaction._id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight="bold" title={transaction.transactionId}>
                                {truncateId(transaction.transactionId)}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {transaction.userName || 'Unknown User'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {transaction.userEmail}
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
                                ₹{(transaction.amount || transaction.totalAmount || 0).toFixed(2)}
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
                            <TableCell>
                              <Chip
                                label={transaction.paymentStatus}
                                color={getStatusColor(transaction.paymentStatus)}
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
                    count={filteredTransactions.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    labelRowsPerPage="Rows per page:"
                    labelDisplayedRows={({ from, to, count }) =>
                      `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`
                    }
                  />
                </TableContainer>
              )}
            </CardContent>
          </Card>
            </Box>
          )}
        </>
      )}
    </Box>
  )
}

export default AdminBillingHistory
