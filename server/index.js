const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Create the "transactions" table automatically
pool.query(`
  CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`)
.then(() => console.log('✅ Table "transactions" created'))
.catch(err => console.error('❌ Database Error:', err));

// Route 1: Get all transactions
app.get('/transactions', async (req, res) => {
  const result = await pool.query('SELECT * FROM transactions ORDER BY date DESC');
  res.json(result.rows);
});

// Route 2: Add a transaction
app.post('/transactions', async (req, res) => {
  const { amount, category } = req.body;
  const result = await pool.query(
    'INSERT INTO transactions (amount, category) VALUES ($1, $2) RETURNING *',
    [amount, category]
  );
  res.json(result.rows[0]);
});

app.listen(5000, () => console.log('Finance API running on port 5000'));