const Machine = require('../models/Machine');
const { sendSuccess } = require('../utils/response');
const pool = require('../config/database');

exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get all machines
    const machines = await Machine.getAll();

    // Calculate statistics
    const totalMachines = machines.length;
    const operationalMachines = machines.filter(m => m.is_operational).length;
    const machinesInMaintenance = machines.filter(m => 
      m.current_state === 'Maintenance' || m.current_state === 'MAINTENANCE'
    ).length;
    const machinesWithAlerts = machines.filter(m => 
      m.current_state === 'WARNING' || 
      m.current_state === 'ERROR' || 
      m.current_state === 'Warning' || 
      m.current_state === 'Error'
    ).length;

    // Calculate average availability
    const machinesWithAvailability = machines.filter(m => m.availability_percent !== null);
    const avgAvailability = machinesWithAvailability.length > 0
      ? machinesWithAvailability.reduce((sum, m) => sum + parseFloat(m.availability_percent || 0), 0) / machinesWithAvailability.length
      : 0;

    // Calculate total runtime
    const totalRuntime = machines.reduce((sum, m) => sum + parseFloat(m.total_runtime_hours || 0), 0);

    // Calculate total interventions
    const totalInterventions = machines.reduce((sum, m) => sum + parseInt(m.total_interventions_count || 0), 0);

    // Calculate average MTTR
    const machinesWithMTTR = machines.filter(m => m.mttr_minutes !== null && m.mttr_minutes !== undefined);
    const avgMTTR = machinesWithMTTR.length > 0
      ? machinesWithMTTR.reduce((sum, m) => sum + parseFloat(m.mttr_minutes || 0), 0) / machinesWithMTTR.length
      : 0;

    // Calculate average MTBF
    const machinesWithMTBF = machines.filter(m => m.mtbf_hours !== null && m.mtbf_hours !== undefined);
    const avgMTBF = machinesWithMTBF.length > 0
      ? machinesWithMTBF.reduce((sum, m) => sum + parseFloat(m.mtbf_hours || 0), 0) / machinesWithMTBF.length
      : 0;

    // Get machines by type
    const machinesByType = machines.reduce((acc, m) => {
      const type = m.machine_type || 'Unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    // Get machines by state
    const machinesByState = machines.reduce((acc, m) => {
      const state = m.current_state || 'OK';
      acc[state] = (acc[state] || 0) + 1;
      return acc;
    }, {});

    // Get spare parts count
    const sparePartsResult = await pool.query(`
      SELECT 
        COUNT(*) as total_parts,
        COUNT(CASE WHEN quantity > 0 THEN 1 END) as parts_in_stock,
        COUNT(CASE WHEN quantity = 0 OR quantity IS NULL THEN 1 END) as parts_out_of_stock
      FROM spare_parts
    `).catch(() => ({ rows: [{ total_parts: 0, parts_in_stock: 0, parts_out_of_stock: 0 }] }));

    const spareParts = sparePartsResult.rows[0] || { total_parts: 0, parts_in_stock: 0, parts_out_of_stock: 0 };

    // Get technicians count
    const techniciansResult = await pool.query(`
      SELECT COUNT(*) as total_technicians
      FROM technicians
      WHERE status = 'Active'
    `).catch(() => ({ rows: [{ total_technicians: 0 }] }));

    const activeTechnicians = parseInt(techniciansResult.rows[0]?.total_technicians || 0);

    // Sensors count (estimate based on machines)
    const estimatedSensors = totalMachines * 4;

    const stats = {
      machines: {
        total: totalMachines,
        operational: operationalMachines,
        in_maintenance: machinesInMaintenance,
        with_alerts: machinesWithAlerts,
        by_type: machinesByType,
        by_state: machinesByState,
      },
      metrics: {
        average_availability: parseFloat(avgAvailability.toFixed(2)),
        total_runtime_hours: parseFloat(totalRuntime.toFixed(2)),
        total_interventions: totalInterventions,
        average_mttr_minutes: parseFloat(avgMTTR.toFixed(2)),
        average_mtbf_hours: parseFloat(avgMTBF.toFixed(2)),
      },
      spare_parts: {
        total: parseInt(spareParts.total_parts),
        in_stock: parseInt(spareParts.parts_in_stock),
        out_of_stock: parseInt(spareParts.parts_out_of_stock),
      },
      technicians: {
        active: activeTechnicians,
      },
      sensors: {
        estimated_total: estimatedSensors,
      },
      alerts: {
        total: machinesWithAlerts,
      },
    };

    sendSuccess(res, 'Dashboard statistics retrieved successfully', stats);
  } catch (error) {
    next(error);
  }
};



