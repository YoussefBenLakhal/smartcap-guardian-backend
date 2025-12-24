const { MACHINE_STATES, MAINTENANCE_THRESHOLDS } = require('./constants');

/**
 * Get machine health status based on runtime and interventions
 */
const getMachineHealthStatus = (totalRuntimeHours, interventionCount) => {
  if (totalRuntimeHours >= MAINTENANCE_THRESHOLDS.CRITICAL_RUNTIME) {
    return MACHINE_STATES.ERROR;
  }
  if (totalRuntimeHours >= MAINTENANCE_THRESHOLDS.WARNING_RUNTIME) {
    return MACHINE_STATES.WARNING;
  }
  if (interventionCount >= MAINTENANCE_THRESHOLDS.CRITICAL_INTERVENTIONS) {
    return MACHINE_STATES.ERROR;
  }
  if (interventionCount >= MAINTENANCE_THRESHOLDS.WARNING_INTERVENTIONS) {
    return MACHINE_STATES.WARNING;
  }
  return MACHINE_STATES.OK;
};

/**
 * Calculate MTTR (Mean Time To Repair)
 */
const calculateMTTR = (totalInterventionDuration, interventionCount) => {
  if (interventionCount === 0) return 0;
  return (totalInterventionDuration / interventionCount).toFixed(2);
};

/**
 * Calculate MTBF (Mean Time Between Failures)
 */
const calculateMTBF = (totalRuntimeHours, interventionCount) => {
  if (interventionCount === 0) return 0;
  return (totalRuntimeHours / interventionCount).toFixed(2);
};

/**
 * Calculate availability percentage
 */
const calculateAvailability = (operationalHours, totalHours) => {
  if (totalHours === 0) return 100;
  return ((operationalHours / totalHours) * 100).toFixed(2);
};

/**
 * Format machine data for response
 */
const formatMachineResponse = (machine) => {
  return {
    ...machine,
    health_status: getMachineHealthStatus(
      machine.total_runtime_hours, 
      machine.total_interventions_count
    ),
    mttr: machine.mttr_minutes,
    mtbf: machine.mtbf_hours,
  };
};

/**
 * Generate machine summary
 */
const generateMachineSummary = (machines) => {
  return {
    total_machines: machines.length,
    operational: machines.filter(m => m.is_operational).length,
    offline: machines.filter(m => !m.is_operational).length,
    by_type: machines.reduce((acc, m) => {
      acc[m.machine_type] = (acc[m.machine_type] || 0) + 1;
      return acc;
    }, {}),
    by_state: machines.reduce((acc, m) => {
      acc[m.current_state] = (acc[m.current_state] || 0) + 1;
      return acc;
    }, {}),
  };
};

/**
 * Check if maintenance is due
 */
const isMaintenanceDue = (lastMaintenanceDate, maintenanceIntervalHours) => {
  if (!lastMaintenanceDate || !maintenanceIntervalHours) return false;
  
  const lastMaintenance = new Date(lastMaintenanceDate);
  const nextMaintenance = new Date(lastMaintenance.getTime() + maintenanceIntervalHours * 60 * 60 * 1000);
  
  return new Date() >= nextMaintenance;
};

/**
 * Format date to ISO string
 */
const formatDate = (date) => {
  return new Date(date).toISOString();
};

/**
 * Parse pagination parameters
 */
const parsePagination = (page = 1, limit = 20) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
  const offset = (pageNum - 1) * limitNum;

  return { pageNum, limitNum, offset };
};

module.exports = {
  getMachineHealthStatus,
  calculateMTTR,
  calculateMTBF,
  calculateAvailability,
  formatMachineResponse,
  generateMachineSummary,
  isMaintenanceDue,
  formatDate,
  parsePagination,
};
