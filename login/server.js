// server.js
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = 3000;

// PostgreSQL connection
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'floodportal',
  password: 'passwordanda',
  port: 5432,
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
  secret: 'rahsia123',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 300000 } // 5 minit auto logout
}));

// Serve frontend
app.use(express.static('public'));

// ================== SIGNUP ==================
app.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await pool.query('INSERT INTO users(email,password) VALUES($1,$2)', [email, hashedPassword]);
    res.json({ success: true, message: 'User registered' });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: 'Error registering user' });
  }
});

// ================== LOGIN ==================
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  if(result.rows.length === 0) {
    return res.json({ success: false, message: 'Email not found' });
  }

  const user = result.rows[0];
  const match = await bcrypt.compare(password, user.password);
  if(match){
    req.session.user = { email: user.email };
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.json({ success: false, message: 'Wrong password' });
  }
});

// ================== CHECK SESSION ==================
app.get('/check-session', (req, res) => {
  if(req.session.user){
    res.json({ loggedIn: true, user: req.session.user });
  } else {
    res.json({ loggedIn: false });
  }
});

// ================== LOGOUT ==================
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
