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
  TextField,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Rating,
  Chip
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Refresh as RefreshIcon,
  Key as KeyIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const UserDashboard = () => {
  const { user, logout, updatePassword } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [openPasswordDialog, setOpenPasswordDialog] = useState(false);
  const [ratingStore, setRatingStore] = useState(null);
  const [userRating, setUserRating] = useState(0);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const loadStores = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/stores', {
        params: { search }
      });
      setStores(response.data);
    } catch (error) {
      showMessage('error', 'Failed to load stores');
    }
    setLoading(false);
  }, [search]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleRateStore = (store) => {
    setRatingStore(store);
    setUserRating(store.user_rating || 0);
  };

  const submitRating = async () => {
    try {
      await axios.post('http://localhost:5000/api/ratings', {
        store_id: ratingStore.id,
        rating: userRating
      });
      setRatingStore(null);
      showMessage('success', 'Rating submitted successfully');
      loadStores();
    } catch (error) {
      showMessage('error', error.response?.data?.error || 'Failed to submit rating');
    }
  };

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }

    const result = await updatePassword(passwordData.currentPassword, passwordData.newPassword);
    
    if (result.success) {
      setOpenPasswordDialog(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showMessage('success', result.message);
    } else {
      showMessage('error', result.error);
    }
  };

  const StoreCard = ({ store }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            {store.name}
          </Typography>
          
          <Typography variant="body2" color="textSecondary" paragraph>
            {store.address}
          </Typography>

          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Rating value={store.average_rating} readOnly precision={0.1} />
            <Typography variant="body2" color="textSecondary">
              ({Number(store.average_rating).toFixed(1)})
            </Typography>
            <Chip 
              label={`${store.total_ratings} ratings`} 
              size="small" 
              variant="outlined"
            />
          </Box>

          {store.user_rating ? (
            <Box>
              <Typography variant="body2" gutterBottom>
                Your rating:
              </Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Rating value={store.user_rating} readOnly />
                <Button 
                  size="small" 
                  variant="outlined"
                  onClick={() => handleRateStore(store)}
                >
                  Change Rating
                </Button>
              </Box>
            </Box>
          ) : (
            <Button 
              fullWidth 
              variant="contained"
              onClick={() => handleRateStore(store)}
              sx={{ mt: 1 }}
            >
              Rate This Store
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            User Dashboard
          </Typography>
          <Typography variant="body1" sx={{ mr: 2 }}>
            Welcome, {user?.name}
          </Typography>
          <IconButton color="inherit" onClick={() => setOpenPasswordDialog(true)}>
            <KeyIcon />
          </IconButton>
          <IconButton color="inherit" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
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

        <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
          <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
            <TextField
              label="Search Stores"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              sx={{ minWidth: 300 }}
              placeholder="Search by name or address..."
            />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadStores}
              disabled={loading}
            >
              Refresh
            </Button>
            <Typography variant="body2" color="textSecondary" sx={{ ml: 'auto' }}>
              Found {stores.length} stores
            </Typography>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {stores.map((store) => (
            <Grid item xs={12} sm={6} md={4} key={store.id}>
              <StoreCard store={store} />
            </Grid>
          ))}
        </Grid>

        {stores.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="textSecondary">
                No stores found
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                Try adjusting your search criteria
              </Typography>
            </Paper>
          </motion.div>
        )}
      </Container>

      {/* Rating Dialog */}
      <Dialog open={!!ratingStore} onClose={() => setRatingStore(null)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Rate {ratingStore?.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 2 }}>
            <Typography variant="body1" gutterBottom>
              How would you rate this store?
            </Typography>
            <Rating
              value={userRating}
              onChange={(event, newValue) => setUserRating(newValue)}
              size="large"
              sx={{ fontSize: '3rem', my: 2 }}
            />
            <Typography variant="body2" color="textSecondary">
              {userRating > 0 ? `You selected ${userRating} star${userRating > 1 ? 's' : ''}` : 'Select a rating'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRatingStore(null)}>Cancel</Button>
          <Button 
            onClick={submitRating} 
            variant="contained"
            disabled={!userRating}
          >
            Submit Rating
          </Button>
        </DialogActions>
      </Dialog>

      {/* Password Update Dialog */}
      <Dialog open={openPasswordDialog} onClose={() => setOpenPasswordDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Password</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Current Password"
            type="password"
            fullWidth
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
          />
          <TextField
            margin="dense"
            label="New Password"
            type="password"
            fullWidth
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            helperText="8-16 characters with uppercase and special character"
          />
          <TextField
            margin="dense"
            label="Confirm New Password"
            type="password"
            fullWidth
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenPasswordDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdatePassword} variant="contained">
            Update Password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserDashboard;