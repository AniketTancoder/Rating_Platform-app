import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Tab,
  Tabs,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Add as AddIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({ total_users: 0, total_stores: 0, total_ratings: 0 });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [openStoreDialog, setOpenStoreDialog] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });
  
  const [newStore, setNewStore] = useState({
    name: '',
    email: '',
    address: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 0) {
        const statsResponse = await axios.get('http://localhost:5000/api/dashboard/stats');
        setStats(statsResponse.data);
      } else if (activeTab === 1) {
        const usersResponse = await axios.get('http://localhost:5000/api/users', {
          params: { search, role: roleFilter, sortBy: sortConfig.key, sortOrder: sortConfig.direction }
        });
        setUsers(usersResponse.data);
      } else if (activeTab === 2) {
        const storesResponse = await axios.get('http://localhost:5000/api/stores', {
          params: { search, sortBy: sortConfig.key, sortOrder: sortConfig.direction }
        });
        setStores(storesResponse.data);
      }
    } catch (error) {
      showMessage('error', 'Failed to load data');
    }
    setLoading(false);
  }, [activeTab, search, roleFilter, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const handleCreateUser = async () => {
    try {
      await axios.post('http://localhost:5000/api/register', newUser);
      setOpenUserDialog(false);
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      showMessage('success', 'User created successfully');
      loadDashboardData();
    } catch (error) {
      showMessage('error', error.response?.data?.error || 'Failed to create user');
    }
  };

  const handleCreateStore = async () => {
    try {
      await axios.post('http://localhost:5000/api/stores', newStore);
      setOpenStoreDialog(false);
      setNewStore({ name: '', email: '', address: '' });
      showMessage('success', 'Store created successfully');
      loadDashboardData();
    } catch (error) {
      showMessage('error', error.response?.data?.error || 'Failed to create store');
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'error',
      store_owner: 'warning',
      user: 'success'
    };
    return colors[role] || 'default';
  };

  const StatCard = ({ title, value, icon, color }) => (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Card sx={{ background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`, color: 'white' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {title}
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
              {value}
            </Typography>
            <Typography variant="h4">
              {icon}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Dashboard
          </Typography>
          <Typography variant="body1" sx={{ mr: 2 }}>
            Welcome, {user?.name}
          </Typography>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Alert severity={message.type} sx={{ mb: 2 }}>
                {message.text}
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <Paper elevation={2} sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(e, newValue) => setActiveTab(newValue)}
            variant="fullWidth"
          >
            <Tab label="Dashboard" />
            <Tab label="Users" />
            <Tab label="Stores" />
          </Tabs>
        </Paper>

        {activeTab === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="Total Users"
                  value={stats.total_users}
                  icon="👥"
                  color="#6366f1"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="Total Stores"
                  value={stats.total_stores}
                  icon="🏪"
                  color="#10b981"
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <StatCard
                  title="Total Ratings"
                  value={stats.total_ratings}
                  icon="⭐"
                  color="#f59e0b"
                />
              </Grid>
            </Grid>
          </motion.div>
        )}

        {activeTab === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Box display="flex" gap={2} mb={3} flexWrap="wrap">
              <TextField
                label="Search Users"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <TextField
                select
                label="Filter by Role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="">All Roles</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="store_owner">Store Owner</MenuItem>
                <MenuItem value="user">User</MenuItem>
              </TextField>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={loadDashboardData}
                disabled={loading}
              >
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenUserDialog(true)}
              >
                Add User
              </Button>
            </Box>

            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'name'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('name')}
                      >
                        Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'email'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('email')}
                      >
                        Email
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'role'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('role')}
                      >
                        Role
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Rating</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} hover>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.address}</TableCell>
                      <TableCell>
                        <Chip 
                          label={user.role} 
                          color={getRoleColor(user.role)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {user.role === 'store_owner' && user.store_rating ? (
                          <Chip
                            label={Number(user.store_rating).toFixed(1)}
                            color="primary"
                            variant="outlined"
                          />
                        ) : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </motion.div>
        )}

        {activeTab === 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Box display="flex" gap={2} mb={3} flexWrap="wrap">
              <TextField
                label="Search Stores"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={loadDashboardData}
                disabled={loading}
              >
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenStoreDialog(true)}
              >
                Add Store
              </Button>
            </Box>

            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'name'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('name')}
                      >
                        Store Name
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'email'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('email')}
                      >
                        Email
                      </TableSortLabel>
                    </TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>
                      <TableSortLabel
                        active={sortConfig.key === 'average_rating'}
                        direction={sortConfig.direction}
                        onClick={() => handleSort('average_rating')}
                      >
                        Rating
                      </TableSortLabel>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {stores.map((store) => (
                    <TableRow key={store.id} hover>
                      <TableCell>{store.name}</TableCell>
                      <TableCell>{store.email}</TableCell>
                      <TableCell>{store.address}</TableCell>
                      <TableCell>
                        <Chip
                          label={Number(store.average_rating).toFixed(1)}
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </motion.div>
        )}
      </Container>

      {/* Add User Dialog */}
      <Dialog open={openUserDialog} onClose={() => setOpenUserDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New User</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Full Name"
            fullWidth
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            helperText="20-60 characters"
          />
          <TextField
            margin="dense"
            label="Email"
            type="email"
            fullWidth
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Password"
            type="password"
            fullWidth
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            helperText="8-16 characters with uppercase and special character"
          />
          <TextField
            margin="dense"
            label="Address"
            multiline
            rows={2}
            fullWidth
            value={newUser.address}
            onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
            helperText="Max 400 characters"
          />
          <TextField
            margin="dense"
            select
            label="Role"
            fullWidth
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
          >
            <MenuItem value="user">User</MenuItem>
            <MenuItem value="store_owner">Store Owner</MenuItem>
            <MenuItem value="admin">Admin</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUserDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateUser} variant="contained">
            Create User
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Store Dialog */}
      <Dialog open={openStoreDialog} onClose={() => setOpenStoreDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Store</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Store Name"
            fullWidth
            value={newStore.name}
            onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
            helperText="20-60 characters"
          />
          <TextField
            margin="dense"
            label="Email"
            type="email"
            fullWidth
            value={newStore.email}
            onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
          />
          <TextField
            margin="dense"
            label="Address"
            multiline
            rows={3}
            fullWidth
            value={newStore.address}
            onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
            helperText="Max 400 characters"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStoreDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateStore} variant="contained">
            Create Store
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;