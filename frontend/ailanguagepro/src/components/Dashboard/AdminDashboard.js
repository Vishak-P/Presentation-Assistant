import React, { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  TextField,
  Avatar,
  Pagination,
  Alert,
  Tabs,
  Tab,
  IconButton,
  CircularProgress,
  Stack,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  AppBar,
  Toolbar,
  Menu,
  Divider,
} from "@mui/material";
import {
  People,
  Assessment,
  TrendingUp,
  VolumeUp,
  Refresh,
  Block,
  CheckCircle,
  ExitToApp,
  AdminPanelSettings,
  Dashboard as DashboardIcon,
  Search,
  Add,
  Edit,
  Delete,
  Visibility,
  Close,
  MoreVert,
} from "@mui/icons-material";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import axiosInstance from "../../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import Navbar from "../Navbar";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [dashboardData, setDashboardData] = useState(null);
  const [usersData, setUsersData] = useState({ users: [], total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [alert, setAlert] = useState(null);
  const [createUserOpen, setCreateUserOpen] = useState(false);
  const [editUserOpen, setEditUserOpen] = useState(false);
  const [viewUserOpen, setViewUserOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const [userForm, setUserForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
    is_active: true,
    first_name: '',
    last_name: '',
    native_language: ''
  });
  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/admin/dashboard");
      setDashboardData(response.data);
      setAlert(null);
    } catch (error) {
      console.error('Dashboard data error:', error);
      // Mock data for demo
      setDashboardData({
        overview: {
          total_users: 150,
          active_users: 89,
          total_submissions: 1250,
          average_score: 82.5
        },
        daily_activity: [],
        popular_words: []
      });
      setAlert({ type: "warning", message: "Using demo data - API not available" });
    } finally {
      setLoading(false);
    }
  };

  const fetchUsersData = async () => {
    setUsersLoading(true);
    try {
      const response = await axiosInstance.get("/admin/users", {
        params: { page: currentPage, limit: 10, search: userSearch },
      });
      setUsersData(response.data);
      setAlert(null);
    } catch (error) {
      console.error('Users data error:', error);
      // Mock data for demo
      const mockUsers = [
        {
          _id: '507f1f77bcf86cd799439012',
          username: 'john_doe',
          email: 'john@example.com',
          role: 'user',
          is_active: true,
          created_at: new Date().toISOString(),
          stats: { total_submissions: 25, average_score: 85.2 },
          profile: { first_name: 'John', last_name: 'Doe', native_language: 'English' }
        },
        {
          _id: '507f1f77bcf86cd799439013',
          username: 'jane_smith',
          email: 'jane@example.com',
          role: 'user',
          is_active: true,
          created_at: new Date().toISOString(),
          stats: { total_submissions: 18, average_score: 78.9 },
          profile: { first_name: 'Jane', last_name: 'Smith', native_language: 'Spanish' }
        },
        {
          _id: '507f1f77bcf86cd799439011',
          username: 'BhavanKalyan',
          email: 'bhavan@example.com',
          role: 'user',
          is_active: true,
          created_at: new Date().toISOString(),
          stats: { total_submissions: 12, average_score: 92.1 },
          profile: { first_name: 'Bhavan', last_name: 'Kalyan', native_language: 'Telugu' }
        }
      ];
      setUsersData({ users: mockUsers, total_pages: 1 });
      setAlert({ type: "warning", message: "Using demo data - API not available" });
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (currentTab === 1) fetchUsersData();
  }, [currentTab, currentPage, userSearch]);

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Permanently delete user "${username}"? This action cannot be undone.`)) return;

    try {
      const response = await axiosInstance.delete(`/admin/users/${userId}?permanent=true`);
      setAlert({ type: "success", message: response.data.message || `User "${username}" deleted permanently` });
      fetchUsersData();
    } catch (error) {
      console.error('Delete user error:', error);
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        // API not available - use demo mode
        setUsersData(prev => ({
          ...prev,
          users: prev.users.filter(user => user._id !== userId)
        }));
        setAlert({ type: "success", message: `User "${username}" deleted permanently (Demo Mode - API unavailable)` });
      } else {
        setAlert({ type: "error", message: error.response?.data?.error || `Failed to delete user "${username}"` });
      }
    }
  };

  const handleCreateUser = async () => {
    if (!userForm.username || !userForm.email || !userForm.password) {
      setAlert({ type: "error", message: "Please fill in all required fields" });
      return;
    }
    
    try {
      const response = await axiosInstance.post('/admin/users', userForm);
      setAlert({ type: "success", message: response.data.message || "User created successfully" });
      setCreateUserOpen(false);
      resetUserForm();
      fetchUsersData();
    } catch (error) {
      console.error('Create user error:', error);
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        // API not available - use demo mode
        const newUser = {
          _id: Date.now().toString(),
          username: userForm.username,
          email: userForm.email,
          role: userForm.role,
          is_active: userForm.is_active,
          created_at: new Date().toISOString(),
          stats: { total_submissions: 0, average_score: 0 },
          profile: {
            first_name: userForm.first_name,
            last_name: userForm.last_name,
            native_language: userForm.native_language
          }
        };
        setUsersData(prev => ({
          ...prev,
          users: [...prev.users, newUser]
        }));
        setAlert({ type: "success", message: "User created successfully (Demo Mode - API unavailable)" });
      } else {
        setAlert({ type: "error", message: error.response?.data?.error || "Failed to create user" });
      }
      setCreateUserOpen(false);
      resetUserForm();
    }
  };

  const handleUpdateUser = async () => {
    if (!userForm.username || !userForm.email) {
      setAlert({ type: "error", message: "Username and email are required" });
      return;
    }
    
    try {
      const updateData = { ...userForm };
      if (!updateData.password) {
        delete updateData.password;
      }
      const response = await axiosInstance.put(`/admin/users/${selectedUser._id}`, updateData);
      setAlert({ type: "success", message: response.data.message || "User updated successfully" });
      setEditUserOpen(false);
      resetUserForm();
      fetchUsersData();
    } catch (error) {
      console.error('Update user error:', error);
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        // API not available - use demo mode
        setUsersData(prev => ({
          ...prev,
          users: prev.users.map(user => 
            user._id === selectedUser._id 
              ? {
                  ...user,
                  username: userForm.username,
                  email: userForm.email,
                  role: userForm.role,
                  is_active: userForm.is_active,
                  profile: {
                    ...user.profile,
                    first_name: userForm.first_name,
                    last_name: userForm.last_name,
                    native_language: userForm.native_language
                  }
                }
              : user
          )
        }));
        setAlert({ type: "success", message: "User updated successfully (Demo Mode - API unavailable)" });
      } else {
        setAlert({ type: "error", message: error.response?.data?.error || "Failed to update user" });
      }
      setEditUserOpen(false);
      resetUserForm();
    }
  };

  const resetUserForm = () => {
    setUserForm({
      username: '',
      email: '',
      password: '',
      role: 'user',
      is_active: true,
      first_name: '',
      last_name: '',
      native_language: ''
    });
    setSelectedUser(null);
  };

  const openCreateDialog = () => {
    resetUserForm();
    setCreateUserOpen(true);
  };

  const openEditDialog = (user) => {
    setSelectedUser(user);
    setUserForm({
      username: user.username || '',
      email: user.email || '',
      password: '',
      role: user.role || 'user',
      is_active: user.is_active !== false,
      first_name: user.profile?.first_name || '',
      last_name: user.profile?.last_name || '',
      native_language: user.profile?.native_language || ''
    });
    setEditUserOpen(true);
  };

  const openViewDialog = (user) => {
    setSelectedUser(user);
    setViewUserOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleProfileMenuOpen = (event) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "#F8F9FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={60} sx={{ color: "#6366F1", mb: 2 }} />
          <Typography variant="h6" sx={{ color: "#6B7280" }}>
            Loading admin dashboard...
          </Typography>
        </Box>
      </Box>
    );
  }

  const activityData = {
    labels: dashboardData?.daily_activity?.map((item) =>
      new Date(item._id.date).toLocaleDateString()
    ) || [],
    datasets: [
      {
        label: "Submissions",
        data: dashboardData?.daily_activity?.map((item) => item.submissions) || [],
        borderColor: "#6366F1",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Active Users",
        data: dashboardData?.daily_activity?.map((item) => item.unique_users_count) || [],
        borderColor: "#6B7280",
        backgroundColor: "rgba(107, 114, 128, 0.1)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const popularWordsData = {
    labels: dashboardData?.overview?.popular_words?.map((item) => item._id) || [],
    datasets: [
      {
        label: "Practice Count",
        data: dashboardData?.overview?.popular_words?.map((item) => item.count) || [],
        backgroundColor: [
          "#6366F1", "#8B5CF6", "#F59E0B", "#EF4444", "#06B6D4",
          "#84CC16", "#F97316", "#EC4899", "#9CA3AF", "#6B7280"
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "top" } },
    scales: {
      y: { beginAtZero: true, grid: { color: "#F3F4F6" } },
      x: { grid: { color: "#F3F4F6" } },
    },
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <Navbar userRole="admin" />
      
      {/* Tabs Section */}
      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid #E5E7EB', flexShrink: 0 }}>
        <Container maxWidth="lg" sx={{ overflow: 'auto' }}>
          <Tabs value={currentTab} onChange={handleTabChange} sx={{ minHeight: 'auto' }}>
            <Tab 
              icon={<DashboardIcon />} 
              label="Dashboard" 
              sx={{ 
                color: currentTab === 0 ? '#6366F1' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                '&.Mui-selected': { color: '#6366F1' }
              }} 
            />
            <Tab 
              icon={<People />} 
              label="Users" 
              sx={{ 
                color: currentTab === 1 ? '#6366F1' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                '&.Mui-selected': { color: '#6366F1' }
              }} 
            />
          </Tabs>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 }, px: { xs: 1, sm: 2, md: 3 }, flex: 1, overflow: 'auto' }}>
        {alert && (
          <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 3, borderRadius: 2 }}>
            {alert.message}
          </Alert>
        )}

        {currentTab === 0 && (
          <>
            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {[
                {
                  icon: People,
                  count: dashboardData?.overview?.total_users || 0,
                  label: "Total Users",
                  color: "#6366F1",
                  bgColor: "#F0F4FF",
                },
                {
                  icon: TrendingUp,
                  count: dashboardData?.overview?.active_users || 0,
                  label: "Active Users",
                  color: "#6B7280",
                  bgColor: "#F3F4F6",
                },
                {
                  icon: VolumeUp,
                  count: dashboardData?.overview?.total_submissions || 0,
                  label: "Total Submissions",
                  color: "#F59E0B",
                  bgColor: "#FEF3C7",
                },
                {
                  icon: Assessment,
                  count: (dashboardData?.overview?.average_score ?? 0).toFixed(1) + "%",
                  label: "Average Score",
                  color: "#EF4444",
                  bgColor: "#FEE2E2",
                },
                {
                  icon: TrendingUp,
                  count: dashboardData?.overview?.active_today || 0,
                  label: "Active Today",
                  color: "#10B981",
                  bgColor: "#ECFDF5",
                },
              ].map(({ icon: Icon, count, label, color, bgColor }, i) => (
                <Grid item xs={12} sm={6} md={4} lg={2.4} key={i}>
                  <Card sx={{ borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", height: "100%" }}>
                    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Box sx={{
                          p: 2,
                          borderRadius: 2,
                          bgcolor: bgColor,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minWidth: 56
                        }}>
                          <Icon sx={{ fontSize: 24, color }} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="h5" sx={{ fontWeight: 700, color: "#1F2937", fontSize: { xs: "1.2rem", sm: "1.5rem" } }}>
                            {count}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#6B7280", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
                            {label}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Charts */}
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <Card sx={{ borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", minHeight: { xs: 300, sm: 400 }, display: "flex", flexDirection: "column" }}>
                  <CardContent sx={{ p: { xs: 2, sm: 3 }, flex: 1, display: "flex", flexDirection: "column" }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: "#1F2937", fontSize: { xs: "1rem", sm: "1.25rem" } }}>
                        Daily Activity (Last 30 Days)
                      </Typography>
                      <IconButton onClick={fetchDashboardData} sx={{ color: "#6B7280" }}>
                        <Refresh />
                      </IconButton>
                    </Box>
                    <Box sx={{ flex: 1, minHeight: 0, position: "relative" }}>
                      {activityData.labels.length > 0 ? (
                        <Line data={activityData} options={chartOptions} />
                      ) : (
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                          <Typography sx={{ color: "#6B7280" }}>No activity data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} lg={4}>
                <Card sx={{ borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", minHeight: { xs: 300, sm: 400 }, display: "flex", flexDirection: "column" }}>
                  <CardContent sx={{ p: { xs: 2, sm: 3 }, flex: 1, display: "flex", flexDirection: "column" }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "#1F2937", mb: 2, fontSize: { xs: "1rem", sm: "1.25rem" } }}>
                      Popular Words
                    </Typography>
                    <Box sx={{ flex: 1, minHeight: 0, position: "relative" }}>
                      {popularWordsData.labels.length > 0 ? (
                        <Bar data={popularWordsData} options={{ ...chartOptions, plugins: { legend: { display: false } } }} />
                      ) : (
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
                          <Typography sx={{ color: "#6B7280" }}>No data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* User Activities Section */}
            <Grid container spacing={3} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <Card sx={{ borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "auto" }}>
                  <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: "#1F2937", mb: 3 }}>
                      Most Active Users (Last 30 Days)
                    </Typography>
                    {dashboardData?.user_activities?.length > 0 ? (
                      <TableContainer>
                        <Table>
                          <TableHead sx={{ bgcolor: "#F7FAFC" }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>User</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>Sessions</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>Avg Score</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>Practice Time</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>Last Activity</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: "#374151" }}>Trend</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {dashboardData.user_activities.map((activity, index) => (
                              <TableRow key={activity.user_id} sx={{ "&:hover": { bgcolor: "#F9FAFB" } }}>
                                <TableCell>
                                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                    <Avatar sx={{ bgcolor: "#6366F1", width: 32, height: 32 }}>
                                      {activity.username?.charAt(0).toUpperCase() || "U"}
                                    </Avatar>
                                    <Box>
                                      <Typography sx={{ fontWeight: 600, color: "#1F2937" }}>
                                        {activity.username}
                                      </Typography>
                                      <Typography variant="caption" sx={{ color: "#6B7280" }}>
                                        {activity.email}
                                      </Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Typography sx={{ fontWeight: 600, color: "#1F2937" }}>
                                    {activity.total_sessions}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={`${activity.avg_score}%`}
                                    size="small"
                                    sx={{
                                      bgcolor: activity.avg_score >= 80 ? "#ECFDF5" : activity.avg_score >= 60 ? "#FEF3C7" : "#FEE2E2",
                                      color: activity.avg_score >= 80 ? "#166534" : activity.avg_score >= 60 ? "#92400E" : "#DC2626",
                                      fontWeight: 600,
                                    }}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Typography sx={{ color: "#6B7280" }}>
                                    {Math.round(activity.total_practice_time / 60)}m
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="caption" sx={{ color: "#6B7280" }}>
                                    {new Date(activity.last_activity).toLocaleDateString()}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={activity.improvement_trend === 'positive' ? 'Improving' : 'Stable'}
                                    size="small"
                                    sx={{
                                      bgcolor: activity.improvement_trend === 'positive' ? "#ECFDF5" : "#F3F4F6",
                                      color: activity.improvement_trend === 'positive' ? "#166534" : "#6B7280",
                                      fontWeight: 600,
                                    }}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <Typography sx={{ color: "#6B7280" }}>No user activity data available</Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </>
        )}

        {currentTab === 1 && (
          <>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 600, color: '#2D3748', mb: 3, fontSize: { xs: "1.5rem", sm: "2rem" } }}>
                User Management
              </Typography>
              
              <Card sx={{ mb: 3, borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "auto" }}>
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                  <Stack spacing={2} sx={{ display: { xs: "flex", sm: "none" } }}>
                    <TextField
                      placeholder="Search users by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      fullWidth
                      size="small"
                    />
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <Button
                        variant="outlined"
                        startIcon={<Search />}
                        onClick={() => {
                          setCurrentPage(1);
                          fetchUsersData();
                        }}
                        sx={{ color: '#6B7280', borderColor: '#6B7280', flex: 1 }}
                        size="small"
                      >
                        Search
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={openCreateDialog}
                        sx={{ 
                          bgcolor: '#6366F1',
                          '&:hover': {
                            bgcolor: '#4F46E5'
                          }
                        }}
                        size="small"
                      >
                        Add
                      </Button>
                    </Box>
                  </Stack>
                  
                  <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 2, alignItems: "center" }}>
                    <TextField
                      placeholder="Search users by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      sx={{ flexGrow: 1 }}
                      size="small"
                    />
                    <Button
                      variant="outlined"
                      startIcon={<Search />}
                      onClick={() => {
                        setCurrentPage(1);
                        fetchUsersData();
                      }}
                      sx={{ color: '#6B7280', borderColor: '#6B7280' }}
                    >
                      Search
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={openCreateDialog}
                      sx={{ 
                        bgcolor: '#6366F1',
                        '&:hover': {
                          bgcolor: '#4F46E5'
                        }
                      }}
                    >
                      Add User
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Box>

            <Card sx={{ borderRadius: 2, border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", overflow: "auto" }}>
              <CardContent sx={{ p: { xs: 1, sm: 0 } }}>
                {usersLoading && (
                  <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                    <CircularProgress sx={{ color: "#6366F1" }} />
                  </Box>
                )}
                {usersData && usersData.users && usersData.users.length > 0 ? (
                  <>
                    <TableContainer sx={{ overflowX: "auto" }}>
                      <Table sx={{ minWidth: { xs: 500, sm: 700 } }}>
                        <TableHead sx={{ bgcolor: "#F7FAFC" }}>
                          <TableRow>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>User</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Email</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Role</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Sessions</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Avg Score</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: "#374151", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {usersData.users.map((user) => (
                            <TableRow key={user._id} sx={{ "&:hover": { bgcolor: "#F9FAFB" } }}>
                              <TableCell sx={{ p: { xs: 1, sm: 2 } }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 } }}>
                                  <Avatar sx={{ bgcolor: "#6366F1", width: { xs: 28, sm: 32 }, height: { xs: 28, sm: 32 } }}>
                                    {user.username?.charAt(0).toUpperCase() || "U"}
                                  </Avatar>
                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography sx={{ fontWeight: 600, color: "#1F2937", fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
                                      {user.username || "Unknown"}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: "#6B7280", fontSize: { xs: "0.65rem", sm: "0.75rem" } }}>
                                      Joined {new Date(user.created_at).toLocaleDateString()}
                                    </Typography>
                                  </Box>
                                </Box>
                              </TableCell>
                              <TableCell sx={{ color: "#6B7280", p: { xs: 1, sm: 2 }, fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>{user.email}</TableCell>
                              <TableCell sx={{ p: { xs: 1, sm: 2 } }}>
                                <Chip
                                  label={user.role}
                                  size="small"
                                  sx={{
                                    bgcolor: user.role === "admin" ? "#F0F4FF" : "#F3F4F6",
                                    color: user.role === "admin" ? "#6366F1" : "#6B7280",
                                    fontWeight: 600,
                                    fontSize: { xs: "0.65rem", sm: "0.75rem" }
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ color: "#6B7280", p: { xs: 1, sm: 2 }, fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
                                {user.stats?.total_submissions || 0}
                              </TableCell>
                              <TableCell sx={{ color: "#6B7280", p: { xs: 1, sm: 2 }, fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
                                {user.stats?.average_score?.toFixed(1) || "0.0"}%
                              </TableCell>
                              <TableCell sx={{ p: { xs: 1, sm: 2 } }}>
                                <Chip
                                  label={user.is_active ? "Active" : "Inactive"}
                                  size="small"
                                  icon={user.is_active ? <CheckCircle /> : <Block />}
                                  sx={{
                                    bgcolor: user.is_active ? "#ECFDF5" : "#FEE2E2",
                                    color: user.is_active ? "#166534" : "#DC2626",
                                    fontWeight: 600,
                                    fontSize: { xs: "0.65rem", sm: "0.75rem" }
                                  }}
                                />
                              </TableCell>
                              <TableCell sx={{ p: { xs: 1, sm: 2 } }}>
                                <Stack direction="row" spacing={{ xs: 0.25, sm: 0.5 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => openViewDialog(user)}
                                    sx={{ color: "#6366F1", p: { xs: "4px", sm: "8px" } }}
                                  >
                                    <Visibility fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => openEditDialog(user)}
                                    sx={{ color: "#F59E0B", p: { xs: "4px", sm: "8px" } }}
                                  >
                                    <Edit fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleDeleteUser(user._id, user.username)}
                                    sx={{ color: "#EF4444", p: { xs: "4px", sm: "8px" } }}
                                  >
                                    <Delete fontSize="small" />
                                  </IconButton>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box sx={{ display: "flex", justifyContent: "center", p: { xs: 2, sm: 3 }, overflowX: "auto" }}>
                      <Pagination
                        count={usersData.total_pages}
                        page={currentPage}
                        onChange={(e, page) => setCurrentPage(page)}
                        size="small"
                        sx={{
                          "& .MuiPaginationItem-root.Mui-selected": {
                            bgcolor: "#6366F1",
                            color: "white",
                          },
                        }}
                      />
                    </Box>
                  </>
                ) : !usersLoading ? (
                  <Box sx={{ textAlign: "center", py: 8 }}>
                    <Typography sx={{ color: "#6B7280", fontSize: "1.1rem" }}>
                      No users found
                    </Typography>
                  </Box>
                ) : null}
              </CardContent>
            </Card>
          </>
        )}

        {/* Create User Dialog */}
        <Dialog open={createUserOpen} onClose={() => setCreateUserOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New User</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="Username"
                value={userForm.username}
                onChange={(e) => setUserForm({...userForm, username: e.target.value})}
                fullWidth
                required
              />
              <TextField
                label="Email"
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                fullWidth
                required
              />
              <TextField
                label="Password"
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                fullWidth
                required
              />
              <TextField
                label="First Name"
                value={userForm.first_name}
                onChange={(e) => setUserForm({...userForm, first_name: e.target.value})}
                fullWidth
              />
              <TextField
                label="Last Name"
                value={userForm.last_name}
                onChange={(e) => setUserForm({...userForm, last_name: e.target.value})}
                fullWidth
              />
              <TextField
                label="Native Language"
                value={userForm.native_language}
                onChange={(e) => setUserForm({...userForm, native_language: e.target.value})}
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={userForm.role}
                  onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                >
                  <MenuItem value="user">User</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <FormControlLabel
                control={
                  <Switch
                    checked={userForm.is_active}
                    onChange={(e) => setUserForm({...userForm, is_active: e.target.checked})}
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateUserOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateUser}>Create</Button>
          </DialogActions>
        </Dialog>

        {/* Edit User Dialog */}
        <Dialog open={editUserOpen} onClose={() => setEditUserOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit User</DialogTitle>
          <DialogContent>
            <Stack spacing={3} sx={{ mt: 1 }}>
              <TextField
                label="Username"
                value={userForm.username}
                onChange={(e) => setUserForm({...userForm, username: e.target.value})}
                fullWidth
                required
              />
              <TextField
                label="Email"
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                fullWidth
                required
              />
              <TextField
                label="New Password (leave blank to keep current)"
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                fullWidth
              />
              <TextField
                label="First Name"
                value={userForm.first_name}
                onChange={(e) => setUserForm({...userForm, first_name: e.target.value})}
                fullWidth
              />
              <TextField
                label="Last Name"
                value={userForm.last_name}
                onChange={(e) => setUserForm({...userForm, last_name: e.target.value})}
                fullWidth
              />
              <TextField
                label="Native Language"
                value={userForm.native_language}
                onChange={(e) => setUserForm({...userForm, native_language: e.target.value})}
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={userForm.role}
                  onChange={(e) => setUserForm({...userForm, role: e.target.value})}
                >
                  <MenuItem value="user">User</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <FormControlLabel
                control={
                  <Switch
                    checked={userForm.is_active}
                    onChange={(e) => setUserForm({...userForm, is_active: e.target.checked})}
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditUserOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleUpdateUser}>Update</Button>
          </DialogActions>
        </Dialog>

        {/* View User Dialog */}
        <Dialog open={viewUserOpen} onClose={() => setViewUserOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            User Details
            <IconButton onClick={() => setViewUserOpen(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {selectedUser && (
              <Stack spacing={2} sx={{ mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: '#6366F1', width: 60, height: 60 }}>
                    {selectedUser.username?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{selectedUser.username}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedUser.email}
                    </Typography>
                  </Box>
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                    <Chip label={selectedUser.role} size="small" />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                    <Chip 
                      label={selectedUser.is_active ? 'Active' : 'Inactive'} 
                      color={selectedUser.is_active ? 'success' : 'error'}
                      size="small" 
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">Total Sessions</Typography>
                    <Typography>{selectedUser.stats?.total_submissions || 0}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">Average Score</Typography>
                    <Typography>{selectedUser.stats?.average_score?.toFixed(1) || '0.0'}%</Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">Joined</Typography>
                    <Typography>{new Date(selectedUser.created_at).toLocaleDateString()}</Typography>
                  </Grid>
                  {selectedUser.profile?.first_name && (
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">First Name</Typography>
                      <Typography>{selectedUser.profile.first_name}</Typography>
                    </Grid>
                  )}
                  {selectedUser.profile?.last_name && (
                    <Grid item xs={6}>
                      <Typography variant="subtitle2" color="text.secondary">Last Name</Typography>
                      <Typography>{selectedUser.profile.last_name}</Typography>
                    </Grid>
                  )}
                  {selectedUser.profile?.native_language && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">Native Language</Typography>
                      <Typography>{selectedUser.profile.native_language}</Typography>
                    </Grid>
                  )}
                </Grid>
              </Stack>
            )}
          </DialogContent>
        </Dialog>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: '#1A202C', py: { xs: 2, sm: 4 }, mt: 4, flexShrink: 0 }}>
        <Container maxWidth="lg" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#718096', fontSize: { xs: "0.75rem", sm: "0.875rem" } }}>
              © 2025 Presentation Assistant. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default AdminDashboard;