const express = require('express');
const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.getConnection((err, connection) => {
  if (err) console.error('Database connection failed:', err);
  else {
    console.log('Connected to MySQL database!');
    connection.release();
  }
});

const app = express();
app.use(express.json());

// ------------------- USERS ROUTES -------------------

// Get all users
app.get('/users', (req, res) => {
  db.query('SELECT * FROM users', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    res.json(results);
  });
});

// Add new user
app.post('/users', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role)
    return res.status(400).json({ error: 'All fields are required' });

  db.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email, password, role],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Database insert failed' });

      const newUser = { id: results.insertId, name, email, password, role };
      res.json({ message: 'User added successfully', user: newUser });
    }
  );
});

// Update user
app.put('/users/:id', (req, res) => {
  const userId = req.params.id;
  const { name, email, password, role } = req.body;

  let fields = [], values = [];
  if (name) { fields.push('name = ?'); values.push(name); }
  if (email) { fields.push('email = ?'); values.push(email); }
  if (password) { fields.push('password = ?'); values.push(password); }
  if (role) { fields.push('role = ?'); values.push(role); }
  if (!fields.length) return res.status(400).json({ error: 'At least one field required' });

  values.push(userId);
  db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values, (err) => {
    if (err) return res.status(500).json({ error: 'Database update failed' });
    res.json({ message: 'User updated successfully' });
  });
});

// Delete user
app.delete('/users/:id', (req, res) => {
  const userId = req.params.id;

  // Delete user projects first
  db.query('DELETE FROM projects WHERE user_id = ?', [userId], (err) => {
    if (err) return res.status(500).json({ error: 'Failed to delete user projects' });

    db.query('DELETE FROM users WHERE id = ?', [userId], (err, results) => {
      if (err) return res.status(500).json({ error: 'Database delete failed' });
      if (results.affectedRows === 0) return res.status(404).json({ message: 'User not found' });
      res.json({ message: 'User and their projects deleted successfully' });
    });
  });
});

// ------------------- PROJECTS ROUTES -------------------

// Get all projects
app.get('/projects', (req, res) => {
  db.query('SELECT * FROM projects', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    res.json(results);
  });
});

// Add new project
app.post('/projects', (req, res) => {
  const { title, description, start_date, end_date, user_id } = req.body;
  if (!title || !description || !start_date || !end_date || !user_id)
    return res.status(400).json({ error: 'All fields are required' });

  db.query(
    'INSERT INTO projects (title, description, start_date, end_date, user_id) VALUES (?, ?, ?, ?, ?)',
    [title, description, start_date, end_date, user_id],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Database insert failed' });

      const newProject = { id: results.insertId, title, description, start_date, end_date, user_id };
      res.json({ message: 'Project added successfully', project: newProject });
    }
  );
});

// Update project
app.put('/projects/:id', (req, res) => {
  const projectId = req.params.id;
  const { title, description, start_date, end_date, user_id } = req.body;

  let fields = [], values = [];
  if (title) fields.push('title = ?'), values.push(title);
  if (description) fields.push('description = ?'), values.push(description);
  if (start_date) fields.push('start_date = ?'), values.push(start_date);
  if (end_date) fields.push('end_date = ?'), values.push(end_date);
  if (user_id) fields.push('user_id = ?'), values.push(user_id);
  if (!fields.length) return res.status(400).json({ error: 'At least one field required' });

  values.push(projectId);
  db.query(`UPDATE projects SET ${fields.join(', ')} WHERE id = ?`, values, (err) => {
    if (err) return res.status(500).json({ error: 'Database update failed' });
    res.json({ message: 'Project updated successfully' });
  });
});

// Delete project
app.delete('/projects/:id', (req, res) => {
  const projectId = req.params.id;
  db.query('DELETE FROM projects WHERE id = ?', [projectId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database delete failed' });
    if (results.affectedRows === 0) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted successfully' });
  });
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});
