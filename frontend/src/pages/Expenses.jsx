import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Plus, Trash2, Fuel, Wrench, ShieldAlert, ListFilter, X } from 'lucide-react';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Search & Filter States
  const [filterText, setFilterText] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterVehicle, setFilterVehicle] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    vehicleId: '',
    expenseType: 'Fuel',
    amount: '',
    expenseDate: new Date().toISOString().slice(0, 10),
    remarks: ''
  });

  const fetchData = async () => {
    try {
      const exp = await api.crud('expenses').list();
      const v = await api.crud('vehicles').list();
      
      // Sort expenses descending by date
      exp.sort((x, y) => new Date(y.expenseDate) - new Date(x.expenseDate));

      setExpenses(exp);
      setVehicles(v);
    } catch (err) {
      console.error('Failed to load expenses:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Apply Search & Filters
  const filteredExpenses = expenses.filter(e => {
    const vehicle = vehicles.find(v => v._id === e.vehicleId);
    const vehicleNo = vehicle ? vehicle.vehicleNo : '';

    const matchesSearch = filterText === '' ||
      vehicleNo.toLowerCase().includes(filterText.toLowerCase()) ||
      (e.remarks && e.remarks.toLowerCase().includes(filterText.toLowerCase()));

    const matchesType = filterType === '' || e.expenseType === filterType;
    const matchesVehicle = filterVehicle === '' || e.vehicleId === filterVehicle;

    return matchesSearch && matchesType && matchesVehicle;
  });

  const handleResetFilters = () => {
    setFilterText('');
    setFilterType('');
    setFilterVehicle('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense log?')) return;
    try {
      await api.crud('expenses').delete(id);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.vehicleId || !formData.amount) {
      alert('Please fill out all fields.');
      return;
    }
    try {
      await api.crud('expenses').create({
        ...formData,
        amount: parseFloat(formData.amount)
      });
      setShowModal(false);
      // Reset form
      setFormData({
        vehicleId: '',
        expenseType: 'Fuel',
        amount: '',
        expenseDate: new Date().toISOString().slice(0, 10),
        remarks: ''
      });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Aggregated Category Metrics (dynamic based on filtered expenses)
  const totalExpense = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  const getCategoryTotal = (type) => {
    return filteredExpenses.filter(e => e.expenseType === type).reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Metrics Banner */}
      <div className="stats-grid">
        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f43f5e, #fb7185)', '--accent-color': '#f43f5e', '--icon-bg': 'rgba(244, 63, 94, 0.15)' }}>
          <div className="stat-info">
            <h3>Fuel Operations</h3>
            <p>₹{getCategoryTotal('Fuel').toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <Fuel size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #8b5cf6, #d946ef)', '--accent-color': '#8b5cf6', '--icon-bg': 'rgba(139, 92, 246, 0.15)' }}>
          <div className="stat-info">
            <h3>Fleet Maintenance</h3>
            <p>₹{getCategoryTotal('Maintenance').toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <Wrench size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f59e0b, #fbbf24)', '--accent-color': '#f59e0b', '--icon-bg': 'rgba(245, 158, 11, 0.15)' }}>
          <div className="stat-info">
            <h3>Challans / Fines</h3>
            <p>₹{getCategoryTotal('Challan').toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <ShieldAlert size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #06b6d4, #3b82f6)', '--accent-color': '#06b6d4', '--icon-bg': 'rgba(6, 182, 212, 0.15)' }}>
          <div className="stat-info">
            <h3>Total Fleet Expenses</h3>
            <p>₹{totalExpense.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <ListFilter size={24} />
          </div>
        </div>
      </div>

      <div className="flex-between">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Fleet Operating Expenses</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Log Expense
        </button>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        {/* Dynamic Filters */}
        <div className="filter-bar">
          <div className="filter-group search-group">
            <label>Search Expenses</label>
            <input
              type="text"
              placeholder="Search Vehicle No, Remarks..."
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <label>Filter by Category</label>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}>
              <option value="">All Categories</option>
              <option value="Fuel">Fuel / Refill</option>
              <option value="Maintenance">Maintenance & Repair</option>
              <option value="Toll">Road Tolls</option>
              <option value="Challan">Challans & Fines</option>
              <option value="Driver">Driver Wages</option>
              <option value="Other">Other Expenses</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Filter by Vehicle</label>
            <select value={filterVehicle} onChange={e => setFilterVehicle(e.target.value)}>
              <option value="">All Vehicles</option>
              {vehicles.map(v => (
                <option key={v._id} value={v._id}>{v.vehicleNo}</option>
              ))}
            </select>
          </div>

          {(filterText || filterType || filterVehicle) && (
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div className="table-container">
          {expenses.length === 0 ? (
            <p className="no-data">No expenses logged yet.</p>
          ) : filteredExpenses.length === 0 ? (
            <p className="no-data">No expenses match active filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Log Date</th>
                  <th>Vehicle Number</th>
                  <th>Expense Category</th>
                  <th>Amount</th>
                  <th>Remarks / Merchant</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map(e => {
                  const vehicle = vehicles.find(v => v._id === e.vehicleId)?.vehicleNo || 'N/A';
                  return (
                    <tr key={e._id}>
                      <td style={{ fontWeight: 600 }}>{e.expenseDate}</td>
                      <td>{vehicle}</td>
                      <td>
                        <span className={`badge ${e.expenseType === 'Fuel' ? 'badge-info' : e.expenseType === 'Maintenance' ? 'badge-success' : 'badge-danger'}`}>
                          {e.expenseType}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>₹{e.amount.toLocaleString('en-IN')}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{e.remarks || '--'}</td>
                      <td>
                        <button onClick={() => handleDelete(e._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE EXPENSE MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Log Fleet Expense</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Vehicle</label>
                <select required value={formData.vehicleId} onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}>
                  <option value="">-- Choose Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v._id} value={v._id}>{v.vehicleNo} - {v.model}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Expense Category</label>
                  <select value={formData.expenseType} onChange={e => setFormData({ ...formData, expenseType: e.target.value })}>
                    <option value="Fuel">Fuel / Refill</option>
                    <option value="Maintenance">Maintenance & Repair</option>
                    <option value="Toll">Road Tolls</option>
                    <option value="Challan">Challans & Fines</option>
                    <option value="Driver">Driver Wages</option>
                    <option value="Other">Other Expenses</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Cost Amount (₹)</label>
                  <input type="number" required min="1" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label>Date of Cost</label>
                <input type="date" required value={formData.expenseDate} onChange={e => setFormData({ ...formData, expenseDate: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Expense Description / Supplier info</label>
                <textarea rows="2" value={formData.remarks} onChange={e => setFormData({ ...formData, remarks: e.target.value })} placeholder="e.g. 40 liters Diesel at BPCL Petrol Station." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
