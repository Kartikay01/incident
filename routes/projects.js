const express = require('express');
const router = express.Router();


const Project = require('../models/Project');
const projects = require('../models/projects.data');

// Get all projects
router.get('/', (req, res) => {
  res.json(projects);
});

// Add a new project
router.post('/add_project', (req, res) => {
  const { id, name } = req.body;
  if (!id || !name) {
    return res.status(400).json({ error: 'id and name are required' });
  }
  // Check for duplicate id
  if (projects.find(p => p.projectID === id)) {
    return res.status(409).json({ error: 'Project with this id already exists' });
  }
  const newProject = new Project(id, name);
  projects.push(newProject);
  res.status(201).json(newProject);
});

module.exports = router;
