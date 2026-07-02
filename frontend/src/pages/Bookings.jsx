import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Plus, Calendar, Car, User, CheckCircle, Clock, Trash2, X } from 'lucide-react';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  // Search & Filter States
  const [filterText, setFilterText] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Form & UI States
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    companyId: '',
    employeeId: '',
    vehicleId: '',
    driverId: '',
    bookingDate: new Date().toISOString().slice(0, 10),
    openingKm: 0,
    openingTime: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5)
  });

  const fetchData = async () => {
    try {
      const b = await api.crud('bookings').list();
      const c = await api.crud('companies').list();
      const e = await api.crud('employees').list();
      const v = await api.crud('vehicles').list();
      const d = await api.crud('drivers').list();

      setCompanies(c);
      setEmployees(e);
      setVehicles(v);
      setDrivers(d);
      
      // Sort bookings descending by createdAt
      b.sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt));
      setBookings(b);
    } catch (err) {
      console.error('Failed to load booking resources:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  // Apply Search & Filters
  const filteredBookings = bookings.filter(b => {
    const companyName = companies.find(c => c._id === b.companyId)?.name || '';
    const employeeName = employees.find(emp => emp._id === b.employeeId)?.name || '';
    const vehicleNo = vehicles.find(v => v._id === b.vehicleId)?.vehicleNo || '';
    const driverName = drivers.find(d => d._id === b.driverId)?.name || '';

    const matchesSearch = filterText === '' ||
      companyName.toLowerCase().includes(filterText.toLowerCase()) ||
      employeeName.toLowerCase().includes(filterText.toLowerCase()) ||
      vehicleNo.toLowerCase().includes(filterText.toLowerCase()) ||
      driverName.toLowerCase().includes(filterText.toLowerCase());

    const matchesCompany = filterCompany === '' || b.companyId === filterCompany;
    const matchesStatus = filterStatus === '' || b.status === filterStatus;
    const matchesDate = filterDate === '' || b.bookingDate === filterDate;

    return matchesSearch && matchesCompany && matchesStatus && matchesDate;
  });

  const handleResetFilters = () => {
    setFilterText('');
    setFilterCompany('');
    setFilterStatus('');
    setFilterDate('');
  };
  // Filter employees relative to chosen company and status Active
  const filteredEmployees = employees.filter(emp => emp.companyId === formData.companyId && emp.status === 'Active');

  const handleCompanyChange = (companyId) => {
    setFormData({
      ...formData,
      companyId,
      employeeId: '' // reset employee choice
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this booking? This will also remove the associated duty slip.')) return;
    try {
      await api.crud('bookings').delete(id);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.companyId || !formData.employeeId || !formData.vehicleId || !formData.driverId) {
      alert('Please fill out all fields.');
      return;
    }
    try {
      await api.crud('bookings').create(formData);
      setShowModal(false);
      // Reset form
      setFormData({
        companyId: '',
        employeeId: '',
        vehicleId: '',
        driverId: '',
        bookingDate: new Date().toISOString().slice(0, 10),
        openingKm: 0,
        openingTime: new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5)
      });
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Pending') return <span className="badge badge-warning"><Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Pending</span>;
    if (status === 'Assigned') return <span className="badge badge-info"><Car size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Active / Assigned</span>;
    if (status === 'Completed') return <span className="badge badge-success"><CheckCircle size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Completed</span>;
    return <span className="badge badge-danger">{status}</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      <div className="flex-between">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Corporate Rental Bookings</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Booking
        </button>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        {/* Dynamic Filters */}
        <div className="filter-bar">
          <div className="filter-group search-group">
            <label>Search Bookings</label>
            <input
              type="text"
              placeholder="Search Passenger, Vehicle, Driver..."
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <label>Corporate Client</label>
            <select value={filterCompany} onChange={e => setFilterCompany(e.target.value)}>
              <option value="">All Companies</option>
              {companies.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Booking Date</label>
            <input
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
            />
          </div>

          {(filterText || filterCompany || filterStatus || filterDate) && (
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div className="table-container">
          {bookings.length === 0 ? (
            <p className="no-data">No bookings logged yet.</p>
          ) : filteredBookings.length === 0 ? (
            <p className="no-data">No bookings match active filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Booking Date</th>
                  <th>Company</th>
                  <th>Employee</th>
                  <th>Vehicle Number</th>
                  <th>Assigned Driver</th>
                  <th>Trip Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map(b => {
                  const company = companies.find(c => c._id === b.companyId)?.name || 'N/A';
                  const employee = employees.find(emp => emp._id === b.employeeId)?.name || 'N/A';
                  const vehicle = vehicles.find(v => v._id === b.vehicleId)?.vehicleNo || 'N/A';
                  const driver = drivers.find(d => d._id === b.driverId)?.name || 'N/A';
                  
                  return (
                    <tr key={b._id}>
                      <td style={{ fontWeight: 600 }}>{b.bookingDate}</td>
                      <td>{company}</td>
                      <td>{employee}</td>
                      <td>{vehicle}</td>
                      <td>{driver}</td>
                      <td>{getStatusBadge(b.status)}</td>
                      <td>
                        {b.status !== 'Completed' && (
                          <button onClick={() => handleDelete(b._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE BOOKING DIALOG */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Log New Corporate Booking</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Select Corporate Customer</label>
                  <select required value={formData.companyId} onChange={e => handleCompanyChange(e.target.value)}>
                    <option value="">-- Choose Company --</option>
                    {companies.filter(c => c.status === 'Active').map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Employee</label>
                  <select required value={formData.employeeId} onChange={e => setFormData({ ...formData, employeeId: e.target.value })} disabled={!formData.companyId}>
                    <option value="">-- Choose Employee --</option>
                    {filteredEmployees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.name} ({emp.designation})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Assign Vehicle</label>
                  <select required value={formData.vehicleId} onChange={e => setFormData({ ...formData, vehicleId: e.target.value })}>
                    <option value="">-- Choose Vehicle --</option>
                    {vehicles.filter(v => v.status === 'Active').map(v => (
                      <option key={v._id} value={v._id}>{v.vehicleNo} - {v.model} ({v.type})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Assign Driver</label>
                  <select required value={formData.driverId} onChange={e => setFormData({ ...formData, driverId: e.target.value })}>
                    <option value="">-- Choose Driver --</option>
                    {drivers.filter(d => d.status === 'Active').map(d => (
                      <option key={d._id} value={d._id}>{d.name} ({d.mobile})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Booking Date</label>
                  <input type="date" required value={formData.bookingDate} onChange={e => setFormData({ ...formData, bookingDate: e.target.value })} />
                </div>
                
                <div className="form-group">
                  <label>Trip Opening KM</label>
                  <input type="number" required min="0" value={formData.openingKm} onChange={e => setFormData({ ...formData, openingKm: parseInt(e.target.value) || 0 })} />
                </div>

                <div className="form-group">
                  <label>Opening Time</label>
                  <input type="time" required value={formData.openingTime} onChange={e => setFormData({ ...formData, openingTime: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Dispatch Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
