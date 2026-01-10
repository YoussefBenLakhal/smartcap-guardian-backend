const Machine = require('../models/Machine');
const Intervention = require('../models/Intervention');
const Operator = require('../models/Operator');
const pool = require('../config/database');
const { sendSuccess } = require('../utils/response');

exports.getMaintenanceReport = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    
    let query = `
      SELECT 
        i.intervention_id,
        i.equipment,
        i.type,
        i.status,
        i.scheduled_date,
        i.completed_date,
        i.description,
        t.first_name || ' ' || t.last_name as technician_name,
        EXTRACT(EPOCH FROM (i.completed_date - i.scheduled_date::timestamp)) / 60 as duration_minutes
      FROM interventions i
      LEFT JOIN technicians t ON i.technician_id = t.technician_id
      WHERE i.type IN ('Maintenance', 'Preventive', 'Corrective')
    `;
    
    const params = [];
    if (start) {
      query += ` AND i.scheduled_date >= $${params.length + 1}`;
      params.push(start);
    }
    if (end) {
      query += ` AND i.scheduled_date <= $${params.length + 1}`;
      params.push(end);
    }
    
    query += ' ORDER BY i.scheduled_date DESC';
    
    const result = await pool.query(query, params);
    
    const reportData = result.rows.map(row => ({
      date: row.scheduled_date,
      machine: row.equipment,
      type: row.type,
      technician: row.technician_name || 'Unassigned',
      duration: Math.round(row.duration_minutes || 0),
      status: row.status,
      description: row.description
    }));
    
    sendSuccess(res, 'Maintenance report generated successfully', reportData);
  } catch (error) {
    next(error);
  }
};

exports.getSafetyReport = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    
    let query = `
      SELECT 
        operator_id,
        name,
        role,
        zone,
        temperature,
        heart_rate,
        status,
        last_updated
      FROM operators
      WHERE 1=1
    `;
    
    const params = [];
    if (start) {
      query += ` AND last_updated >= $${params.length + 1}`;
      params.push(start);
    }
    if (end) {
      query += ` AND last_updated <= $${params.length + 1}`;
      params.push(end);
    }
    
    query += ' ORDER BY last_updated DESC';
    
    const result = await pool.query(query, params);
    
    const reportData = result.rows.map(row => ({
      date: row.last_updated,
      operator: row.name,
      role: row.role,
      zone: row.zone,
      temperature: row.temperature,
      heart_rate: row.heart_rate,
      status: row.status
    }));
    
    sendSuccess(res, 'Safety report generated successfully', reportData);
  } catch (error) {
    next(error);
  }
};

exports.getKPIReport = async (req, res, next) => {
  try {
    const machines = await Machine.getAll();
    
    const totalMachines = machines.length;
    const operationalMachines = machines.filter(m => m.is_operational).length;
    const avgAvailability = machines.length > 0
      ? machines.reduce((sum, m) => sum + parseFloat(m.availability_percent || 0), 0) / machines.length
      : 0;
    const totalRuntime = machines.reduce((sum, m) => sum + parseFloat(m.total_runtime_hours || 0), 0);
    
    const reportData = {
      total_machines: totalMachines,
      operational_machines: operationalMachines,
      average_availability: parseFloat(avgAvailability.toFixed(2)),
      total_runtime_hours: parseFloat(totalRuntime.toFixed(2)),
      generated_at: new Date().toISOString()
    };
    
    sendSuccess(res, 'KPI report generated successfully', reportData);
  } catch (error) {
    next(error);
  }
};

exports.getMachinePerformanceReport = async (req, res, next) => {
  try {
    const { start, end } = req.query;
    
    const machines = await Machine.getAll();
    
    const reportData = machines.map(m => ({
      machine_code: m.machine_code,
      machine_name: m.machine_name,
      machine_type: m.machine_type,
      availability: parseFloat(m.availability_percent || 0),
      total_runtime_hours: parseFloat(m.total_runtime_hours || 0),
      total_interventions: parseInt(m.total_interventions_count || 0),
      mttr_minutes: parseFloat(m.mttr_minutes || 0),
      mtbf_hours: parseFloat(m.mtbf_hours || 0),
      current_state: m.current_state,
      is_operational: m.is_operational
    }));
    
    sendSuccess(res, 'Machine performance report generated successfully', reportData);
  } catch (error) {
    next(error);
  }
};


