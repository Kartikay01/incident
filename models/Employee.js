// Employee model
class Employee {
  constructor(emp_ID, emp_name, emailID, level, assignedProject) {
    this.emp_ID = emp_ID;
    this.emp_name = emp_name;
    this.emailID = emailID;
    this.level = level;
    this.assignedProject = assignedProject;
  }
}

module.exports = Employee;
