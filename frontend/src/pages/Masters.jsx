import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Plus, Edit2, Trash2, Building, Users, UserCheck, ShieldAlert, Car, CircleDot } from 'lucide-react';

export default function Masters() {
  const [activeTab, setActiveTab] = useState('companies');
  
  // Data lists
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [owners, setOwners] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);

  // Modals and form state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // add | edit
  const [editingId, setEditingId] = useState(null);
  
  // Single form states matching active tab
  const [companyForm, setCompanyForm] = useState({ name: '', gstNo: '', address: '', contactPerson: '', mobile: '', email: '', status: 'Active' });
  const [employeeForm, setEmployeeForm] = useState({ companyId: '', name: '', mobile: '', designation: '', status: 'Active' });
  const [ownerForm, setOwnerForm] = useState({ name: '', mobile: '', address: '', bankDetails: { accNo: '', bankName: '', ifsc: '' } });
  const [vehicleForm, setVehicleForm] = useState({ ownerId: '', vehicleNo: '', model: '', type: 'Sedan', status: 'Active' });
  const [driverForm, setDriverForm] = useState({ name: '', mobile: '', licenseNo: '', status: 'Active' });

  // Fetch all lists
  const fetchAll = async () => {
    try {
      const c = await api.crud('companies').list();
      const e = await api.crud('employees').list();
      const o = await api.crud('vehicle-owners').list();
      const v = await api.crud('vehicles').list();
      const d = await api.crud('drivers').list();

      setCompanies(c);
      setEmployees(e);
      setOwners(o);
      setVehicles(v);
      setDrivers(d);
    } catch (err) {
      console.error('Error fetching masters:', err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    // Reset forms
    setCompanyForm({ name: '', gstNo: '', address: '', contactPerson: '', mobile: '', email: '', status: 'Active' });
    setEmployeeForm({ companyId: companies[0]?._id || '', name: '', mobile: '', designation: '', status: 'Active' });
    setOwnerForm({ name: '', mobile: '', address: '', bankDetails: { accNo: '', bankName: '', ifsc: '' } });
    setVehicleForm({ ownerId: owners[0]?._id || '', vehicleNo: '', model: '', type: 'Sedan', status: 'Active' });
    setDriverForm({ name: '', mobile: '', licenseNo: '', status: 'Active' });
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setModalMode('edit');
    setEditingId(item._id);
    
    if (activeTab === 'companies') setCompanyForm({ ...item });
    if (activeTab === 'employees') setEmployeeForm({ ...item });
    if (activeTab === 'owners') setOwnerForm({ ...item, bankDetails: item.bankDetails || { accNo: '', bankName: '', ifsc: '' } });
    if (activeTab === 'vehicles') setVehicleForm({ ...item });
    if (activeTab === 'drivers') setDriverForm({ ...item });
    
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.crud(activeTab === 'owners' ? 'vehicle-owners' : activeTab).delete(id);
      fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let body;
      let resource = activeTab;
      if (activeTab === 'owners') {
        body = ownerForm;
        resource = 'vehicle-owners';
      } else if (activeTab === 'companies') body = companyForm;
      else if (activeTab === 'employees') body = employeeForm;
      else if (activeTab === 'vehicles') body = vehicleForm;
      else if (activeTab === 'drivers') body = driverForm;

      if (modalMode === 'add') {
        await api.crud(resource).create(body);
      } else {
        await api.crud(resource).update(editingId, body);
      }
      setShowModal(false);
      fetchAll();
    } catch (err) {
      alert(err.message);
    }
  };

  // Status badges
  const renderStatus = (status) => {
    if (status === 'Active' || status === 'OnDuty') return <span className="badge badge-success">{status}</span>;
    if (status === 'Inactive' || status === 'Maintenance') return <span className="badge badge-warning">{status}</span>;
    return <span className="badge badge-danger">{status}</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Tab Navigation header */}
      <div className="flex-between">
        <div className="tabs-container" style={{ marginBottom: 0, borderBottom: 'none' }}>
          <button className={`tab-btn ${activeTab === 'companies' ? 'active' : ''}`} onClick={() => setActiveTab('companies')}>
            <Building size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Companies
          </button>
          <button className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`} onClick={() => setActiveTab('employees')}>
            <Users size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Employees
          </button>
          <button className={`tab-btn ${activeTab === 'owners' ? 'active' : ''}`} onClick={() => setActiveTab('owners')}>
            <UserCheck size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Vehicle Owners
          </button>
          <button className={`tab-btn ${activeTab === 'vehicles' ? 'active' : ''}`} onClick={() => setActiveTab('vehicles')}>
            <Car size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Vehicles
          </button>
          <button className={`tab-btn ${activeTab === 'drivers' ? 'active' : ''}`} onClick={() => setActiveTab('drivers')}>
            <CircleDot size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Drivers
          </button>
        </div>
        
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} /> Add New
        </button>
      </div>

      {/* Tables Container */}
      <div className="glass-card" style={{ padding: '20px' }}>
        
        {activeTab === 'companies' && (
          <div className="table-container">
            {companies.length === 0 ? <p className="no-data">No companies registered</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Company Name</th>
                    <th>GST Number</th>
                    <th>Contact Person</th>
                    <th>Mobile</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map(c => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td>{c.gstNo}</td>
                      <td>{c.contactPerson}</td>
                      <td>{c.mobile}</td>
                      <td>{c.email}</td>
                      <td>{renderStatus(c.status)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => openEditModal(c)} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(c._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="table-container">
            {employees.length === 0 ? <p className="no-data">No employees registered</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Company</th>
                    <th>Designation</th>
                    <th>Mobile</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(e => {
                    const compName = companies.find(c => c._id === e.companyId)?.name || 'Unknown';
                    return (
                      <tr key={e._id}>
                        <td style={{ fontWeight: 600 }}>{e.name}</td>
                        <td>{compName}</td>
                        <td>{e.designation}</td>
                        <td>{e.mobile}</td>
                        <td>{renderStatus(e.status)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => openEditModal(e)} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(e._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'owners' && (
          <div className="table-container">
            {owners.length === 0 ? <p className="no-data">No vehicle owners registered</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Owner Name</th>
                    <th>Mobile</th>
                    <th>Address</th>
                    <th>Bank Details</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {owners.map(o => (
                    <tr key={o._id}>
                      <td style={{ fontWeight: 600 }}>{o.name}</td>
                      <td>{o.mobile}</td>
                      <td>{o.address}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {o.bankDetails?.bankName ? (
                          <>
                            Bank: {o.bankDetails.bankName}<br />
                            A/C: {o.bankDetails.accNo}<br />
                            IFSC: {o.bankDetails.ifsc}
                          </>
                        ) : 'Not Provided'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => openEditModal(o)} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(o._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'vehicles' && (
          <div className="table-container">
            {vehicles.length === 0 ? <p className="no-data">No vehicles registered</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Vehicle No</th>
                    <th>Model</th>
                    <th>Type</th>
                    <th>Owner</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => {
                    const ownerName = owners.find(o => o._id === v.ownerId)?.name || 'Unknown';
                    return (
                      <tr key={v._id}>
                        <td style={{ fontWeight: 600 }}>{v.vehicleNo}</td>
                        <td>{v.model}</td>
                        <td>{v.type}</td>
                        <td>{ownerName}</td>
                        <td>{renderStatus(v.status)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => openEditModal(v)} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(v._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'drivers' && (
          <div className="table-container">
            {drivers.length === 0 ? <p className="no-data">No drivers registered</p> : (
              <table>
                <thead>
                  <tr>
                    <th>Driver Name</th>
                    <th>Mobile</th>
                    <th>License Number</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map(d => (
                    <tr key={d._id}>
                      <td style={{ fontWeight: 600 }}>{d.name}</td>
                      <td>{d.mobile}</td>
                      <td>{d.licenseNo}</td>
                      <td>{renderStatus(d.status)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button onClick={() => openEditModal(d)} style={{ background: 'none', border: 'none', color: 'var(--secondary)', cursor: 'pointer' }}><Edit2 size={16} /></button>
                          <button onClick={() => handleDelete(d._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

      {/* CREATE & EDIT DIALOG */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{modalMode === 'add' ? 'Add' : 'Edit'} {activeTab.slice(0, -1).toUpperCase()}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              
              {activeTab === 'companies' && (
                <>
                  <div className="form-group">
                    <label>Company Name</label>
                    <input type="text" required value={companyForm.name} onChange={e => setCompanyForm({...companyForm, name: e.target.value})} placeholder="e.g. Acme Corporate Solutions" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>GST Number</label>
                      <input type="text" required value={companyForm.gstNo} onChange={e => setCompanyForm({...companyForm, gstNo: e.target.value})} placeholder="22AAAAA0000A1Z5" />
                    </div>
                    <div className="form-group">
                      <label>Contact Person</label>
                      <input type="text" required value={companyForm.contactPerson} onChange={e => setCompanyForm({...companyForm, contactPerson: e.target.value})} placeholder="Name" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Mobile Number</label>
                      <input type="text" required value={companyForm.mobile} onChange={e => setCompanyForm({...companyForm, mobile: e.target.value})} placeholder="Phone number" />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input type="email" required value={companyForm.email} onChange={e => setCompanyForm({...companyForm, email: e.target.value})} placeholder="corporate@acme.com" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Office Address</label>
                    <textarea rows="2" required value={companyForm.address} onChange={e => setCompanyForm({...companyForm, address: e.target.value})} placeholder="Full address" />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={companyForm.status} onChange={e => setCompanyForm({...companyForm, status: e.target.value})}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'employees' && (
                <>
                  <div className="form-group">
                    <label>Select Company</label>
                    <select required value={employeeForm.companyId} onChange={e => setEmployeeForm({...employeeForm, companyId: e.target.value})}>
                      <option value="" disabled>-- Select Company --</option>
                      {companies.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Employee Name</label>
                    <input type="text" required value={employeeForm.name} onChange={e => setEmployeeForm({...employeeForm, name: e.target.value})} placeholder="e.g. Rahul Sharma" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Mobile Number</label>
                      <input type="text" required value={employeeForm.mobile} onChange={e => setEmployeeForm({...employeeForm, mobile: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Designation</label>
                      <input type="text" required value={employeeForm.designation} onChange={e => setEmployeeForm({...employeeForm, designation: e.target.value})} placeholder="e.g. VP Operations" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={employeeForm.status} onChange={e => setEmployeeForm({...employeeForm, status: e.target.value})}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'owners' && (
                <>
                  <div className="form-group">
                    <label>Owner Name</label>
                    <input type="text" required value={ownerForm.name} onChange={e => setOwnerForm({...ownerForm, name: e.target.value})} placeholder="e.g. Vinay Travels" />
                  </div>
                  <div className="form-group">
                    <label>Mobile Number</label>
                    <input type="text" required value={ownerForm.mobile} onChange={e => setOwnerForm({...ownerForm, mobile: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Billing Address</label>
                    <textarea rows="2" required value={ownerForm.address} onChange={e => setOwnerForm({...ownerForm, address: e.target.value})} />
                  </div>
                  <h3 style={{ fontSize: '0.95rem', margin: '14px 0 8px', color: 'var(--secondary)' }}>Settlement Bank Details</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Bank Name</label>
                      <input type="text" value={ownerForm.bankDetails.bankName} onChange={e => setOwnerForm({...ownerForm, bankDetails: { ...ownerForm.bankDetails, bankName: e.target.value }})} placeholder="HDFC Bank" />
                    </div>
                    <div className="form-group">
                      <label>Account Number</label>
                      <input type="text" value={ownerForm.bankDetails.accNo} onChange={e => setOwnerForm({...ownerForm, bankDetails: { ...ownerForm.bankDetails, accNo: e.target.value }})} placeholder="100029302..." />
                    </div>
                    <div className="form-group">
                      <label>IFSC Code</label>
                      <input type="text" value={ownerForm.bankDetails.ifsc} onChange={e => setOwnerForm({...ownerForm, bankDetails: { ...ownerForm.bankDetails, ifsc: e.target.value }})} placeholder="HDFC0000102" />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'vehicles' && (
                <>
                  <div className="form-group">
                    <label>Select Owner</label>
                    <select required value={vehicleForm.ownerId} onChange={e => setVehicleForm({...vehicleForm, ownerId: e.target.value})}>
                      <option value="" disabled>-- Select Owner --</option>
                      {owners.map(o => (
                        <option key={o._id} value={o._id}>{o.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Vehicle Number</label>
                      <input type="text" required value={vehicleForm.vehicleNo} onChange={e => setVehicleForm({...vehicleForm, vehicleNo: e.target.value.toUpperCase()})} placeholder="MH 12 AB 1234" />
                    </div>
                    <div className="form-group">
                      <label>Model & Make</label>
                      <input type="text" required value={vehicleForm.model} onChange={e => setVehicleForm({...vehicleForm, model: e.target.value})} placeholder="e.g. Maruti Ciaz 2023" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Vehicle Category</label>
                      <select value={vehicleForm.type} onChange={e => setVehicleForm({...vehicleForm, type: e.target.value})}>
                        <option value="Hatchback">Hatchback</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="Luxury">Luxury</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select value={vehicleForm.status} onChange={e => setVehicleForm({...vehicleForm, status: e.target.value})}>
                        <option value="Active">Active</option>
                        <option value="Maintenance">Maintenance</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'drivers' && (
                <>
                  <div className="form-group">
                    <label>Driver Name</label>
                    <input type="text" required value={driverForm.name} onChange={e => setDriverForm({...driverForm, name: e.target.value})} placeholder="e.g. Ramesh Kumar" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Mobile Number</label>
                      <input type="text" required value={driverForm.mobile} onChange={e => setDriverForm({...driverForm, mobile: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>License Number</label>
                      <input type="text" required value={driverForm.licenseNo} onChange={e => setDriverForm({...driverForm, licenseNo: e.target.value.toUpperCase()})} placeholder="DL-12XXXXXXXXXXX" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select value={driverForm.status} onChange={e => setDriverForm({...driverForm, status: e.target.value})}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
