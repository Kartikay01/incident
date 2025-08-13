// Incident model
class Incident {
  constructor(incidentID, projectName, incident, currentLevelOfEscalation, timeOfLastEscalation, acknowledged) {
    this.incidentID = incidentID;
    this.projectName = projectName;
    this.incident = incident;
    this.currentLevelOfEscalation = currentLevelOfEscalation;
    this.timeOfLastEscalation = timeOfLastEscalation;
    this.acknowledged = acknowledged;
  }
}

module.exports = Incident;
