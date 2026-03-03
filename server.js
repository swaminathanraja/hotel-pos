const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// MySQL Connection Pool (with environment variable support)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Swaby@2417',
  database: process.env.DB_NAME || 'hotel_pos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

// Initialize Database
async function initDatabase() {
  try {
    console.log('Initializing database...');
    
    // Create database if not exists
    const createDbConnection = mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Swaby@2417'
    });

    // Promisify the query for database creation
    await new Promise((resolve, reject) => {
      createDbConnection.query('CREATE DATABASE IF NOT EXISTS hotel_pos', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    console.log('✓ Database created/ready');
    createDbConnection.end();

    // Wait a moment for the database to be fully created
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create tables
    try {
      await promisePool.query(`
        CREATE TABLE IF NOT EXISTS recipes (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          price DECIMAL(10, 2) NOT NULL,
          category VARCHAR(100),
          img LONGTEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('✓ Recipes table ready');
    } catch (tableErr) {
      console.error('Error creating recipes table:', tableErr.message);
    }

    try {
      await promisePool.query(`
        CREATE TABLE IF NOT EXISTS sales (
          id INT AUTO_INCREMENT PRIMARY KEY,
          sale_date DATE NOT NULL,
          sale_time TIME NOT NULL,
          total DECIMAL(10, 2) NOT NULL,
          items JSON NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX(sale_date)
        )
      `);
      console.log('✓ Sales table ready');
    } catch (tableErr) {
      console.error('Error creating sales table:', tableErr.message);
    }

    console.log('✓ Database initialization complete');
  } catch (error) {
    console.error('✗ Database initialization error:', error.message);
    console.error('Please ensure MySQL is running and credentials are correct');
  }
}

// Initialize DB on startup
initDatabase();

// RECIPES ENDPOINTS

// Get all recipes
app.get('/api/recipes', async (req, res) => {
  try {
    const [recipes] = await promisePool.query('SELECT * FROM recipes');
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add recipe
app.post('/api/recipes', async (req, res) => {
  try {
    const { name, price, category, img } = req.body;
    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price required' });
    }
    
    await promisePool.query(
      'INSERT INTO recipes (name, price, category, img) VALUES (?, ?, ?, ?)',
      [name, price, category || 'Others', img]
    );
    
    res.json({ success: true, message: 'Recipe added' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete recipe
app.delete('/api/recipes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await promisePool.query('DELETE FROM recipes WHERE id = ?', [id]);
    res.json({ success: true, message: 'Recipe deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SALES ENDPOINTS

// Get sales by date
app.get('/api/sales/:date', async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validate date format
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }
    
    const [sales] = await promisePool.query(
      'SELECT * FROM sales WHERE sale_date = ? ORDER BY sale_time DESC',
      [date]
    );
    res.json(sales || []);
  } catch (error) {
    console.error('Error fetching sales history:', error);
    res.status(500).json({ error: 'Failed to load sales history: ' + error.message });
  }
});

// Get daily total
app.get('/api/sales/total/:date', async (req, res) => {
  try {
    const { date } = req.params;
    
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }
    
    const [result] = await promisePool.query(
      'SELECT COALESCE(SUM(total), 0) as total FROM sales WHERE sale_date = ?',
      [date]
    );
    res.json({ total: result[0].total });
  } catch (error) {
    console.error('Error fetching daily total:', error);
    res.status(500).json({ error: 'Failed to load daily total: ' + error.message });
  }
});

// Save sale/checkout
app.post('/api/sales', async (req, res) => {
  try {
    const { items, total } = req.body;
    // Use server local date/time to avoid UTC date shifts which can
    // cause saved sales to appear under a different date than the client expects.
    const now = new Date();
    const pad = (n) => n.toString().padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    
    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Items required' });
    }
    
    await promisePool.query(
      'INSERT INTO sales (sale_date, sale_time, total, items) VALUES (?, ?, ?, ?)',
      [today, time, total, JSON.stringify(items)]
    );
    
    res.json({ success: true, message: 'Sale saved' });
  } catch (error) {
    console.error('Error saving sale:', error);
    res.status(500).json({ error: 'Failed to save sale: ' + error.message });
  }
});

// Health check endpoint (to verify database connection)
app.get('/api/health', async (req, res) => {
  try {
    const [result] = await promisePool.query('SELECT 1');
    res.json({ status: 'OK', message: 'Database connected' });
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({ status: 'ERROR', error: 'Database connection failed: ' + error.message });
  }
});

// Health check endpoint (for deployment monitoring)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server with robust error handling for EADDRINUSE
const HOST = process.env.HOST || '0.0.0.0';
async function startServer(startPort, maxRetries = 5) {
  let port = startPort;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const server = app.listen(port, HOST, () => {
        console.log(`\n${'='.repeat(50)}`);
        console.log(`✓ Hotel POS Server running on http://localhost:${port}`);
        console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`✓ Database: hotel_pos`);
        console.log(`✓ Health Check: GET /api/health`);
        console.log(`${'='.repeat(50)}\n`);
      });

      server.on('error', (err) => {
        // Re-throw so the catch below handles it
        throw err;
      });

      // Successful start
      return;
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') {
        console.warn(`Port ${port} is in use. Trying port ${port + 1}...`);
        port++;
        // small delay before next attempt
        await new Promise(r => setTimeout(r, 200));
        continue;
      }
      console.error('Server failed to start:', err);
      process.exit(1);
    }
  }

  console.error(`Unable to bind to ports ${startPort}..${port}. Please free a port and retry.`);
  process.exit(1);
}

startServer(PORT);
