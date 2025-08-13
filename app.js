const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// Import routes
const projectRoutes = require('./routes/projects');
const employeeRoutes = require('./routes/employees');
const incidentRoutes = require('./routes/incidents');

// Use routes
app.use('/projects', projectRoutes);
app.use('/employees', employeeRoutes);
app.use('/incidents', incidentRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('Incident Management API');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
