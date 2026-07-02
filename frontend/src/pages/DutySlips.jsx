import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ShieldCheck, FileSpreadsheet, MapPin, Clock, Edit, Printer, X } from 'lucide-react';

export default function DutySlips() {
  const [slips, setSlips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [owners, setOwners] = useState([]);

  // Search & Filter States
  const [filterText, setFilterText] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // UI Form States
  const [showModal, setShowModal] = useState(false);
  const [activeSlip, setActiveSlip] = useState(null);
  const [formData, setFormData] = useState({
    closingKm: 0,
    closingTime: '',
    tolls: 0,
    parking: 0,
    driverAllowance: 0,
    remarks: ''
  });

  const fetchData = async () => {
    try {
      const s = await api.dutySlips.list();
      const b = await api.crud('bookings').list();
      const c = await api.crud('companies').list();
      const emp = await api.crud('employees').list();
      const v = await api.crud('vehicles').list();
      const d = await api.crud('drivers').list();
      const o = await api.crud('vehicle-owners').list();

      // Sort slips descending by status (Draft first)
      s.sort((x, y) => (x.status === 'Draft' ? -1 : 1));
      
      setSlips(s);
      setBookings(b);
      setCompanies(c);
      setEmployees(emp);
      setVehicles(v);
      setDrivers(d);
      setOwners(o);
    } catch (err) {
      console.error('Failed to load duty slips:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Apply Search & Filters
  const filteredSlips = slips.filter(s => {
    const booking = bookings.find(b => b._id === s.bookingId);
    const companyName = booking ? (companies.find(c => c._id === booking.companyId)?.name || '') : '';
    const employeeName = booking ? (employees.find(emp => emp._id === booking.employeeId)?.name || '') : '';
    const vehicle = booking ? (vehicles.find(v => v._id === booking.vehicleId)) : null;
    const vehicleNo = vehicle ? vehicle.vehicleNo : '';
    const slipId = `DS-${s._id.slice(-6).toUpperCase()}`;

    const matchesSearch = filterText === '' ||
      slipId.toLowerCase().includes(filterText.toLowerCase()) ||
      companyName.toLowerCase().includes(filterText.toLowerCase()) ||
      employeeName.toLowerCase().includes(filterText.toLowerCase()) ||
      vehicleNo.toLowerCase().includes(filterText.toLowerCase());

    const matchesCompany = filterCompany === '' || (booking && booking.companyId === filterCompany);
    const matchesStatus = filterStatus === '' || s.status === filterStatus;

    return matchesSearch && matchesCompany && matchesStatus;
  });

  const handleResetFilters = () => {
    setFilterText('');
    setFilterCompany('');
    setFilterStatus('');
  };

  const openCloseSlipModal = (slip) => {
    setActiveSlip(slip);
    setFormData({
      closingKm: slip.closingKm || (slip.openingKm + 50), // estimate 50 km default
      closingTime: slip.closingTime || new Date().toLocaleTimeString('en-US', { hour12: false }).slice(0, 5),
      tolls: slip.tolls || 0,
      parking: slip.parking || 0,
      driverAllowance: slip.driverAllowance || 0,
      remarks: slip.remarks || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.closingKm <= activeSlip.openingKm) {
      alert('Closing KM must be greater than Opening KM.');
      return;
    }
    try {
      await api.dutySlips.update(activeSlip._id, formData);
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePrint = (slip) => {
    const booking = bookings.find(b => b._id === slip.bookingId);
    const company = booking ? companies.find(c => c._id === booking.companyId) : null;
    const employee = booking ? employees.find(emp => emp._id === booking.employeeId) : null;
    const vehicle = booking ? vehicles.find(v => v._id === booking.vehicleId) : null;
    const driver = booking ? drivers.find(d => d._id === booking.driverId) : null;
    const owner = vehicle ? owners.find(o => o._id === vehicle.ownerId) : null;

    const printWindow = window.open('', '_blank', 'width=800,height=900');
    
    const slipNo = `DS-${slip._id.slice(-6).toUpperCase()}`;
    const slipDate = booking ? booking.bookingDate : new Date().toISOString().slice(0, 10);
    const clientName = `${company ? company.name : 'N/A'} - ${employee ? employee.name : 'N/A'}`;
    const destination = slip.remarks || 'Local Visit';
    
    const ownerName = owner ? owner.name.toUpperCase() : 'RAJESH TIWARI CAR RENTAL';
    const ownerAddress = owner ? owner.address : 'Adarsh Nagar, Mowa, Raipur (C.G.)';
    const ownerEmail = 'rjshtiwari362@gmail.com';
    const ownerMobile = owner ? owner.mobile : '8878999911, 8878116464, 9200880800';

    const totalKm = slip.closingKm ? (slip.closingKm - slip.openingKm) : '';

    const feedbackHtml = `
      <table style="width: 100%; border-collapse: collapse; margin-top: 5px;">
        <tr>
          <td style="border: 1px solid black; padding: 4px; font-weight: bold; font-size: 11px;">Driver Behavior :</td>
          <td style="border: 1px solid black; padding: 4px; width: 60px;"></td>
        </tr>
        <tr>
          <td style="border: 1px solid black; padding: 4px; font-weight: bold; font-size: 11px;">Vehicle Cleanliness :</td>
          <td style="border: 1px solid black; padding: 4px;"></td>
        </tr>
        <tr>
          <td style="border: 1px solid black; padding: 4px; font-weight: bold; font-size: 11px;">Punctuality :</td>
          <td style="border: 1px solid black; padding: 4px;"></td>
        </tr>
        <tr>
          <td style="border: 1px solid black; padding: 4px; font-weight: bold; font-size: 11px;">Overall Experience :</td>
          <td style="border: 1px solid black; padding: 4px;"></td>
        </tr>
      </table>
    `;

    printWindow.document.write(`
      <html>
        <head>
          <title>Trip Slip - ${slipNo}</title>
          <style>
            body {
              font-family: 'Courier New', Courier, monospace, Arial, sans-serif;
              margin: 10px;
              color: black;
              background-color: white;
            }
            .slip-container {
              border: 2px solid black;
              border-radius: 12px;
              padding: 15px;
              max-width: 700px;
              margin: 0 auto;
              box-sizing: border-box;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid black;
              padding-bottom: 10px;
              margin-bottom: 10px;
            }
            .header .title {
              font-size: 14px;
              font-weight: bold;
              text-decoration: underline;
              margin-bottom: 4px;
            }
            .header .company-name {
              font-size: 20px;
              font-weight: bold;
              margin: 4px 0;
            }
            .header .details {
              font-size: 11px;
              line-height: 1.3;
            }
            
            .meta-grid {
              display: grid;
              grid-template-columns: 2fr 1fr;
              border-bottom: 1px solid black;
              margin-bottom: 10px;
            }
            .meta-left {
              border-right: 1px solid black;
              padding-bottom: 5px;
              padding-right: 5px;
            }
            .meta-right {
              padding-left: 10px;
              padding-bottom: 5px;
            }
            .meta-field {
              font-size: 13px;
              margin: 5px 0;
            }
            .meta-line {
              border-bottom: 1px dashed black;
              display: inline-block;
              width: 75%;
            }
            .meta-line-short {
              border-bottom: 1px dashed black;
              display: inline-block;
              width: 50%;
            }
            
            .grid-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 15px;
            }
            .grid-table th, .grid-table td {
              border: 1px solid black;
              text-align: center;
              padding: 6px;
              font-size: 11px;
            }
            .grid-table th {
              background-color: #f2f2f2;
              font-weight: bold;
            }
            
            .split-container {
              display: grid;
              grid-template-columns: 1.1fr 0.9fr;
              gap: 15px;
              border-bottom: 1px solid black;
              padding-bottom: 15px;
              margin-bottom: 10px;
            }
            .split-left {
              border-right: 1px dashed black;
              padding-right: 15px;
            }
            .split-left .section-title {
              font-size: 11px;
              font-weight: bold;
              margin-bottom: 8px;
              line-height: 1.3;
            }
            .split-left .comments-box {
              border: 1px solid black;
              height: 60px;
              margin-top: 10px;
              padding: 5px;
              font-size: 10px;
            }
            .split-right {
              padding-left: 5px;
            }
            .bill-row {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              margin: 9px 0;
            }
            .bill-dots {
              flex-grow: 1;
              border-bottom: 1px dotted black;
              margin: 0 5px;
              position: relative;
              top: -4px;
            }
            
            .footer-table {
              width: 100%;
              border-collapse: collapse;
            }
            .footer-table th, .footer-table td {
              border: 1px solid black;
              padding: 8px;
              text-align: center;
              font-size: 11px;
            }
            .footer-table th {
              background-color: #f2f2f2;
              font-weight: bold;
            }
            .signature-space {
              height: 25px;
            }

            @media print {
              body {
                margin: 0;
              }
              .slip-container {
                border: 2px solid black;
                border-radius: 12px;
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="slip-container">
            <!-- Header -->
            <div class="header">
              <div class="title">TRIP SLIP / BILL</div>
              <div class="company-name">${ownerName}</div>
              <div class="details">
                ${ownerAddress} | Mail : ${ownerEmail}<br/>
                ${ownerMobile}
              </div>
            </div>

            <!-- Metadata Details -->
            <div class="meta-grid">
              <div class="meta-left">
                <div class="meta-field">No. <span style="font-weight: bold;">${slipNo}</span></div>
                <div class="meta-field" style="margin-top: 8px;">M/s. <span style="font-weight: bold; border-bottom: 1px solid black; padding-bottom: 2px;">${clientName}</span></div>
              </div>
              <div class="meta-right">
                <div class="meta-field">Date: <span style="font-weight: bold;">${slipDate}</span></div>
                <div class="meta-field" style="margin-top: 8px;">Place Visit: <span style="font-weight: bold; border-bottom: 1px solid black; padding-bottom: 2px;">${destination}</span></div>
              </div>
            </div>

            <!-- Table Logs -->
            <table class="grid-table">
              <thead>
                <tr>
                  <th rowspan="2">Date</th>
                  <th colspan="2">Meter</th>
                  <th colspan="2">Time</th>
                  <th rowspan="2">Total Run</th>
                  <th rowspan="2">Signature</th>
                </tr>
                <tr>
                  <th>Starting</th>
                  <th>Closing</th>
                  <th>Opening</th>
                  <th>Closing</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="font-weight: bold;">${slipDate}</td>
                  <td>${slip.openingKm}</td>
                  <td>${slip.closingKm || ''}</td>
                  <td>${slip.openingTime}</td>
                  <td>${slip.closingTime || ''}</td>
                  <td style="font-weight: bold;">${totalKm ? totalKm + ' KM' : ''}</td>
                  <td></td>
                </tr>
                <tr>
                  <td style="height: 18px;"></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td style="height: 18px;"></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td style="height: 18px;"></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
                <tr>
                  <td style="height: 18px;"></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </tbody>
            </table>

            <!-- Split Feedback / Billing Section -->
            <div class="split-container">
              <div class="split-left">
                <div class="section-title">Feedback : Please rate your experience with the driver and the overall cab service</div>
                ${feedbackHtml}
                <div style="font-size: 11px; font-weight: bold; margin-top: 10px;">Additional Comments or Suggestions :</div>
                <div class="comments-box"></div>
              </div>
              <div class="split-right">
                <div class="bill-row">
                  <span>Rent Per Day</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
                <div class="bill-row">
                  <span>Fuel Charges</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
                <div class="bill-row">
                  <span>Extra Hours</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
                <div class="bill-row">
                  <span>Extra Charges</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
                <div class="bill-row">
                  <span>Advance</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
                <div class="bill-row" style="font-weight: bold; margin-top: 15px;">
                  <span>Total</span>
                  <span class="bill-dots"></span>
                  <span>: ......................</span>
                </div>
              </div>
            </div>

            <!-- Footer Details -->
            <table class="footer-table">
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Vehicle No.</th>
                  <th>Driver's Name</th>
                  <th>Customer's Sign</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="font-weight: bold;">${vehicle ? vehicle.model : 'N/A'}</td>
                  <td style="font-weight: bold;">${vehicle ? vehicle.vehicleNo : 'N/A'}</td>
                  <td style="font-weight: bold;">${driver ? driver.name : 'N/A'}</td>
                  <td class="signature-space"></td>
                </tr>
              </tbody>
            </table>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      <div className="flex-between">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Logistical Duty Slips</h2>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Record opening & closing parameters for all trips</span>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        {/* Dynamic Filters */}
        <div className="filter-bar">
          <div className="filter-group search-group">
            <label>Search Duty Slips</label>
            <input
              type="text"
              placeholder="Search Duty Slip ID, Company, Passenger, Vehicle..."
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
              <option value="Draft">Active Trip</option>
              <option value="Invoiced">Closed / Invoiced</option>
            </select>
          </div>

          {(filterText || filterCompany || filterStatus) && (
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div className="table-container">
          {slips.length === 0 ? (
            <p className="no-data">No duty slips logged yet.</p>
          ) : filteredSlips.length === 0 ? (
            <p className="no-data">No duty slips match active filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Duty Slip ID</th>
                  <th>Company / Passenger</th>
                  <th>Vehicle Info</th>
                  <th>Opening Log</th>
                  <th>Closing Log</th>
                  <th>Trip Stats</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSlips.map(s => {
                  const booking = bookings.find(b => b._id === s.bookingId);
                  const company = booking ? companies.find(c => c._id === booking.companyId)?.name : 'N/A';
                  const employee = booking ? employees.find(emp => emp._id === booking.employeeId)?.name : 'N/A';
                  const vehicle = booking ? vehicles.find(v => v._id === booking.vehicleId) : null;
                  
                  const kmTraveled = s.closingKm ? s.closingKm - s.openingKm : null;
                  
                  return (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 600, fontSize: '0.85rem' }}>DS-{s._id.slice(-6).toUpperCase()}</td>
                      <td>
                        <span style={{ fontWeight: 500 }}>{company}</span>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Employee: {employee}</div>
                      </td>
                      <td>
                        {vehicle ? (
                          <>
                            <span style={{ fontWeight: 500 }}>{vehicle.vehicleNo}</span>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{vehicle.model} ({vehicle.type})</div>
                          </>
                        ) : 'N/A'}
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}><MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {s.openingKm} KM</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {s.openingTime}</div>
                      </td>
                      <td>
                        {s.closingKm ? (
                          <>
                            <div style={{ fontSize: '0.85rem' }}><MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {s.closingKm} KM</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}><Clock size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {s.closingTime}</div>
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>On Road...</span>
                        )}
                      </td>
                      <td>
                        {kmTraveled !== null ? (
                          <div style={{ fontSize: '0.85rem' }}>
                            <strong>{kmTraveled} KM</strong> run<br />
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Tolls/Misc: ₹{s.tolls + s.parking + s.driverAllowance}</span>
                          </div>
                        ) : '--'}
                      </td>
                      <td>
                        {s.status === 'Draft' ? (
                          <span className="badge badge-warning">Active Trip</span>
                        ) : (
                          <span className="badge badge-success">Closed / Invoiced</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {s.status === 'Draft' ? (
                            <button className="btn btn-secondary btn-sm" onClick={() => openCloseSlipModal(s)} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Edit size={12} /> Complete Trip
                            </button>
                          ) : (
                            <span style={{ color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                              <ShieldCheck size={14} /> Completed
                            </span>
                          )}
                          <button className="btn btn-secondary btn-sm" onClick={() => handlePrint(s)} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--secondary)', border: 'none' }}>
                            <Printer size={12} /> Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CLOSE TRIP MODAL */}
      {showModal && activeSlip && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Close Trip & Complete Duty Slip</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              
              <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.01)', padding: '16px', marginBottom: '20px', borderStyle: 'dashed' }}>
                <p style={{ fontSize: '0.9rem', marginBottom: '4px' }}><strong>Opening Log:</strong> {activeSlip.openingKm} KM at {activeSlip.openingTime}</p>
                {formData.closingKm > activeSlip.openingKm && (
                  <p style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>
                    <strong>Distance Calculated:</strong> {formData.closingKm - activeSlip.openingKm} KM run
                  </p>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Closing KM reading</label>
                  <input type="number" required min={activeSlip.openingKm + 1} value={formData.closingKm} onChange={e => setFormData({ ...formData, closingKm: parseInt(e.target.value) || 0 })} />
                </div>

                <div className="form-group">
                  <label>Closing Time</label>
                  <input type="time" required value={formData.closingTime} onChange={e => setFormData({ ...formData, closingTime: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Toll Charges (₹)</label>
                  <input type="number" min="0" value={formData.tolls} onChange={e => setFormData({ ...formData, tolls: parseFloat(e.target.value) || 0 })} />
                </div>

                <div className="form-group">
                  <label>Parking Charges (₹)</label>
                  <input type="number" min="0" value={formData.parking} onChange={e => setFormData({ ...formData, parking: parseFloat(e.target.value) || 0 })} />
                </div>

                <div className="form-group">
                  <label>Driver Allowance / DA (₹)</label>
                  <input type="number" min="0" value={formData.driverAllowance} onChange={e => setFormData({ ...formData, driverAllowance: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>

              <div className="form-group">
                <label>Closing Remarks / Route Details</label>
                <textarea rows="2" value={formData.remarks} onChange={e => setFormData({ ...formData, remarks: e.target.value })} placeholder="e.g. Local airport trip. Driver completed route via highway." />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Lock & Release Fleet</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
