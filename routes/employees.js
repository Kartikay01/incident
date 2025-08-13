const express = require('express');
const router = express.Router();


const Employee = require('../models/Employee');
const employees = require('../models/employees.data');
const projects = require('../models/projects.data');

// Get all employees
router.get('/', (req, res) => {
  res.json(employees);
});

// Add a new employee
router.post('/add_employee', (req, res) => {
  const { employee_name, email_id, emp_level } = req.body;
  if (!employee_name || !email_id) {
    return res.status(400).json({ error: 'employee_name, email_id, and emp_level are required' });
  }
  // Check for duplicate email
  if (employees.find(e => e.emailID === email_id)) {
    return res.status(409).json({ error: 'Employee with this email already exists' });
  }
  const emp_ID = employees.length + 1; // Simple auto-increment
  const newEmployee = new Employee(emp_ID, employee_name, email_id, emp_level, null);
  employees.push(newEmployee);
  res.status(201).json(newEmployee);
});

// Assign project to employee
router.post('/assign_project', (req, res) => {
  const { project_name, employee_name } = req.body;
  if (!project_name || !employee_name) {
    return res.status(400).json({ error: 'project_name and employee_name are required' });
  }
  const employee = employees.find(e => e.emp_name === employee_name);
  if (!employee) {
    return res.status(404).json({ error: 'Employee not found' });
  }
  const project = projects.find(p => p.projectName === project_name);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  // Check for duplicate level within the same project
  const duplicateLevel = employees.find(e => e.assignedProject === project_name && e.level === employee.level);
  if (duplicateLevel) {
    return res.status(400).json({ error: 'Another employee is already assigned to this level in the same project' });
  }
  employee.assignedProject = project_name;
  res.json({ message: 'Project assigned', employee });
});

module.exports = router;
