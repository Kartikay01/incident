const express = require('express');
const router = express.Router();


const Incident = require('../models/Incident');
const incidents = require('../models/incidents.data');
const employees = require('../models/employees.data');

// Get all incidents
router.get('/', (req, res) => {
  res.json(incidents);
});

// Create a new incident and assign to level 0 employee in the project
router.post('/create_incident', async (req, res) => {
  const { project_name, incident } = req.body;
  if (!project_name || !incident) {
    return res.status(400).json({ error: 'project_name and incident are required' });
  }
  // Find level 0 employee in the project
  const assignedEmployee = employees.find(e => e.assignedProject === project_name && String(e.level) === '0');
  if (!assignedEmployee) {
    return res.status(404).json({ error: 'No level 0 employee assigned to this project' });
  }
  const incidentID = incidents.length + 1; // Simple auto-increment
  const newIncident = new Incident(
    incidentID,
    project_name,
    incident,
    0, // currentLevelOfEscalation
    new Date().toISOString(), // timeOfLastEscalation
    false // acknowledged
  );
  incidents.push(newIncident);
  await notifyIncidentHook(project_name, incidentID, req, res);
  res.status(201).json({
    message: 'Incident created and assigned to level 0 employee',
    incident: newIncident,
    assignedEmployee
  });
});

// Auto-escalate incidents if not acknowledged and timeOfLastEscalation > 15 mins
router.post('/auto_escalate', async (req, res) => {
  const { project_name, incident_id } = req.body;
  if (!project_name || !incident_id) {
    return res.status(400).json({ error: 'project_name and incident_id are required' });
  }
  const incident = incidents.find(i => i.projectName === project_name && String(i.incidentID) === String(incident_id));
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  if (incident.acknowledged) {
    return res.json({ message: 'Incident already acknowledged', incident });
  }
  const lastEscalation = new Date(incident.timeOfLastEscalation);
  const now = new Date();
  const diffMinutes = (now - lastEscalation) / (1000 * 60);
  if (diffMinutes <= 15) {
    return res.json({ message: 'No escalation needed yet', minutesSinceLastEscalation: diffMinutes });
  }
  // Find max level in this project
  const projectEmployees = employees.filter(e => e.assignedProject === project_name);
  const levels = projectEmployees.map(e => Number(e.level));
  const maxLevel = Math.max(...levels);
  if (incident.currentLevelOfEscalation >= maxLevel) {
    // Auto-rotate to level 0
    incident.currentLevelOfEscalation = 0;
    incident.timeOfLastEscalation = now.toISOString();
    await notifyIncidentHook(project_name, incident.incidentID, req, res);
    return res.json({ message: 'Incident rotated back to level 0 due to timeout', incident });
  }
  incident.currentLevelOfEscalation++;
  incident.timeOfLastEscalation = now.toISOString();
  await notifyIncidentHook(project_name, incident.incidentID, req, res);
  res.json({ message: 'Incident auto-escalated to next level due to timeout', incident });
});
// Escalate incident to next level
router.post('/escalate_incident', async (req, res) => {
  const { project_name, incident_id } = req.body;
  if (!project_name || !incident_id) {
    return res.status(400).json({ error: 'project_name and incident_id are required' });
  }
  const incident = incidents.find(i => i.projectName === project_name && String(i.incidentID) === String(incident_id));
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  // Find max level in this project
  const projectEmployees = employees.filter(e => e.assignedProject === project_name);
  const levels = projectEmployees.map(e => Number(e.level));
  const maxLevel = Math.max(...levels);
  if (incident.currentLevelOfEscalation >= maxLevel) {
    // Auto-rotate to level 0
    incident.currentLevelOfEscalation = 0;
    incident.timeOfLastEscalation = new Date().toISOString();
    await notifyIncidentHook(project_name, incident.incidentID, req, res);
    return res.json({ message: 'Incident rotated back to level 0', incident });
  }
  incident.currentLevelOfEscalation++;
  incident.timeOfLastEscalation = new Date().toISOString();
  await notifyIncidentHook(project_name, incident.incidentID, req, res);
  res.json({ message: 'Incident escalated to next level', incident });
});

// Acknowledge incident
router.post('/ack_incident', (req, res) => {
  const { project_name, incident_id } = req.body;
  if (!project_name || !incident_id) {
    return res.status(400).json({ error: 'project_name and incident_id are required' });
  }
  const incident = incidents.find(i => i.projectName === project_name && String(i.incidentID) === String(incident_id));
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  incident.acknowledged = true;
  res.json({ message: 'Incident acknowledged', incident });
});
const axios = require('axios');
// Helper: Call notify_incident after incident update
async function notifyIncidentHook(projectName, incidentID, req, res) {
  try {
    // Simulate internal call to notify_incident endpoint
    // In production, use a service or event system
    const employee = employees.find(e => e.assignedProject === projectName && String(e.level) === String(incidents.find(i => i.incidentID === incidentID).currentLevelOfEscalation));
    if (!employee) return;
    incidents.find(i => i.incidentID === incidentID).timeOfLastEscalation = new Date().toISOString();
    // Optionally, log or trigger notification here
  } catch (err) {
    // Log error
  }
}
// Notify incident: notify the current level employee and update timeOfLastEscalation
router.post('/notify_incident', (req, res) => {
  const { project_name, incident_id } = req.body;
  if (!project_name || !incident_id) {
    return res.status(400).json({ error: 'project_name and incident_id are required' });
  }
  // Find the incident
  const incident = incidents.find(i => i.projectName === project_name && String(i.incidentID) === String(incident_id));
  if (!incident) {
    return res.status(404).json({ error: 'Incident not found' });
  }
  // Find the employee at the current level for this project
  const employee = employees.find(e => e.assignedProject === project_name && String(e.level) === String(incident.currentLevelOfEscalation));
  if (!employee) {
    return res.status(404).json({ error: 'No employee found at current escalation level for this project' });
  }
  // Update timeOfLastEscalation
  incident.timeOfLastEscalation = new Date().toISOString();
  // Simulate notification (in real app, send email/SMS etc)
  res.json({
    message: 'Incident notification sent to employee at current escalation level',
    incident,
    notifiedEmployee: employee
  });
});

module.exports = router;
