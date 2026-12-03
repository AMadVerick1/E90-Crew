// NOTE: The application now uses Supabase as the data layer.
// The old SQLite auto‑respawn logic has been removed.

const express = require('express');
const path = require('path');
const apiRoutes = require('./server/routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging (clean format)
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[API] ${req.method} ${req.path}`);
  }
  next();
});

// Mount API routes
app.use('/api', apiRoutes);

// Expose Supabase env vars to the admin page (only anon key!)
app.get('/supabase-config.js', (req, res) => {
  res.type('application/javascript');
  res.send(`
    window.__SUPABASE_URL = "${process.env.SUPABASE_URL}";
    window.__SUPABASE_ANON_KEY = "${process.env.SUPABASE_ANON_KEY}";
  `);
});

// Static assets
app.use('/Assets', express.static(path.join(__dirname, 'Assets')));
app.use('/Styles', express.static(path.join(__dirname, 'Styles')));
app.use('/Scripts', express.static(path.join(__dirname, 'Scripts')));
app.use('/Pages', express.static(path.join(__dirname, 'Pages')));

// Friendly HTML URL routes
app.get(['/', '/index', '/index.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'Pages', 'index.html'));
});

app.get(['/about', '/about.html', '/crew'], (req, res) => {
  res.sendFile(path.join(__dirname, 'Pages', 'about.html'));
});

app.get(['/contact', '/contact.html', '/join'], (req, res) => {
  res.sendFile(path.join(__dirname, 'Pages', 'contact.html'));
});

app.get(['/admin', '/admin.html', '/Admin.html'], (req, res) => {
  res.sendFile(path.join(__dirname, 'Pages', 'Admin.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// Start listening if run directly
if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`E90 Social Club Full-Stack Server Running`);
    console.log(`Public Website: http://localhost:${PORT}`);
    console.log(`Public Website: http://localhost:${PORT}/index`);
    console.log(`Admin Panel:   http://localhost:${PORT}/admin`);
    console.log(`About:   http://localhost:${PORT}/about`);
    console.log(`Contact Panel:   http://localhost:${PORT}/contact`);
    console.log(`Admin Login:    admin / admin123`);
    console.log(`===============================================`);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nClosing server...');
    server.close(() => {
      console.log('Server closed. Goodbye!');
      process.exit(0);
    });
  });
}

module.exports = app;
