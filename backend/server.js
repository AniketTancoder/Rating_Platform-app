const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'rating_app'
};

const pool = mysql.createPool(dbConfig);

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const user = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const [users] = await pool.execute(
      'SELECT id, name, email, role, address FROM users WHERE id = ?',
      [user.id]
    );
    
    if (users.length === 0) {
      return res.status(403).json({ error: 'User not found' });
    }
    
    req.user = users[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, address, role = 'user' } = req.body;

    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({ error: 'Name must be between 20-60 characters' });
    }
    if (address.length > 400) {
      return res.status(400).json({ error: 'Address must be less than 400 characters' });
    }
    if (password.length < 8 || password.length > 16 ||
        !/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(password)) {
      return res.status(400).json({
        error: 'Password must be 8-16 characters with at least one uppercase and one special character'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.insertId,
        name,
        email,
        role,
        address
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/stores', authenticateToken, async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;

    let query = `
      SELECT s.*,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    const params = [];

    if (search) {
      query += ` WHERE s.name LIKE ? OR s.address LIKE ?`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` GROUP BY s.id`;

    const validSortColumns = ['name', 'email', 'address', 'average_rating'];
    if (validSortColumns.includes(sortBy)) {
      query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC'}`;
    }

    const [stores] = await pool.execute(query, params);

    for (let store of stores) {
      const [userRatings] = await pool.execute(
        'SELECT rating FROM ratings WHERE store_id = ? AND user_id = ?',
        [store.id, req.user.id]
      );
      store.user_rating = userRatings.length > 0 ? userRatings[0].rating : null;
    }

    res.json(stores);
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/stores', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can create stores' });
    }

    const { name, email, address } = req.body;

    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({ error: 'Name must be between 20-60 characters' });
    }
    if (address.length > 400) {
      return res.status(400).json({ error: 'Address must be less than 400 characters' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address) VALUES (?, ?, ?)',
      [name, email, address]
    );

    res.status(201).json({
      message: 'Store created successfully',
      store: {
        id: result.insertId,
        name,
        email,
        address
      }
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/ratings', authenticateToken, async (req, res) => {
  try {
    const { store_id, rating } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1-5' });
    }

    const [existingRatings] = await pool.execute(
      'SELECT id FROM ratings WHERE store_id = ? AND user_id = ?',
      [store_id, req.user.id]
    );

    if (existingRatings.length > 0) {
      await pool.execute(
        'UPDATE ratings SET rating = ? WHERE store_id = ? AND user_id = ?',
        [rating, store_id, req.user.id]
      );
      res.json({ message: 'Rating updated successfully' });
    } else {
      await pool.execute(
        'INSERT INTO ratings (store_id, user_id, rating) VALUES (?, ?, ?)',
        [store_id, req.user.id, rating]
      );
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (error) {
    console.error('Rating error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can view users' });
    }

    const { search, role, sortBy = 'name', sortOrder = 'asc' } = req.query;
    
    let query = 'SELECT id, name, email, address, role FROM users WHERE 1=1';
    const params = [];
    
    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR address LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (role) {
      query += ` AND role = ?`;
      params.push(role);
    }
    
    const validSortColumns = ['name', 'email', 'address', 'role'];
    if (validSortColumns.includes(sortBy)) {
      query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC'}`;
    }

    const [users] = await pool.execute(query, params);

    for (let user of users) {
      if (user.role === 'store_owner') {
        const [stores] = await pool.execute(
          `SELECT s.id, s.name, COALESCE(AVG(r.rating), 0) as average_rating
           FROM stores s 
           LEFT JOIN ratings r ON s.id = r.store_id 
           WHERE s.email = ?
           GROUP BY s.id`,
          [user.email]
        );
        user.store_rating = stores.length > 0 ? stores[0].average_rating : 0;
      }
    }

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can view dashboard' });
    }

    const [[{ total_users }]] = await pool.execute('SELECT COUNT(*) as total_users FROM users');
    const [[{ total_stores }]] = await pool.execute('SELECT COUNT(*) as total_stores FROM stores');
    const [[{ total_ratings }]] = await pool.execute('SELECT COUNT(*) as total_ratings FROM ratings');

    res.json({
      total_users: parseInt(total_users),
      total_stores: parseInt(total_stores),
      total_ratings: parseInt(total_ratings)
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/dashboard/store-owner', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'store_owner') {
      return res.status(403).json({ error: 'Only store owners can access this dashboard' });
    }

    const [stores] = await pool.execute(
      `SELECT s.*, COALESCE(AVG(r.rating), 0) as average_rating
       FROM stores s 
       LEFT JOIN ratings r ON s.id = r.store_id 
       WHERE s.email = ?
       GROUP BY s.id`,
      [req.user.email]
    );

    if (stores.length === 0) {
      return res.status(404).json({ error: 'Store not found for this user' });
    }

    const store = stores[0];

    const [ratings] = await pool.execute(
      `SELECT u.name, u.email, r.rating, r.created_at 
       FROM ratings r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.store_id = ? 
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      store: {
        ...store,
        average_rating: parseFloat(store.average_rating)
      },
      ratings
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/users/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const [users] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [req.user.id]
    );

    const user = users[0];
    const validPassword = await bcrypt.compare(currentPassword, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    if (newPassword.length < 8 || newPassword.length > 16 || 
        !/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(newPassword)) {
      return res.status(400).json({ 
        error: 'New password must be 8-16 characters with at least one uppercase and one special character' 
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, req.user.id]
    );

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});