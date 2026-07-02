import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { DollarSign, Landmark, CheckCircle2, AlertCircle, Sparkles, X } from 'lucide-react';

export default function Settlements() {
  const [settlements, setSettlements] = useState([]);
  const [owners, setOwners] = useState([]);
  const [invoices, setInvoices] = useState([]);

  // Search & Filter States
  const [filterText, setFilterText] = useState('');
  const [filterOwner, setFilterOwner] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // UI Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedSettlement, setSelectedSettlement] = useState(null);
  const [disburseForm, setDisburseForm] = useState({
    paidAmount: 0,
    settlementDate: new Date().toISOString().slice(0, 10)
  });

  const fetchData = async () => {
    try {
      const s = await api.settlements.list();
      const o = await api.crud('vehicle-owners').list();
      const inv = await api.invoices.list();

      // Sort settlements descending
      s.sort((x, y) => (x.status === 'Pending' ? -1 : 1));

      setSettlements(s);
      setOwners(o);
      setInvoices(inv);
    } catch (err) {
      console.error('Failed to load settlements:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Apply Search & Filters
  const filteredSettlements = settlements.filter(s => {
    const owner = owners.find(o => o._id === s.ownerId);
    const ownerName = owner ? owner.name : '';
    const invoice = invoices.find(inv => inv._id === s.invoiceId);
    const invoiceNo = invoice ? invoice.invoiceNo : '';

    const matchesSearch = filterText === '' ||
      ownerName.toLowerCase().includes(filterText.toLowerCase()) ||
      invoiceNo.toLowerCase().includes(filterText.toLowerCase());

    const matchesOwner = filterOwner === '' || s.ownerId === filterOwner;
    const matchesStatus = filterStatus === '' || s.status === filterStatus;

    return matchesSearch && matchesOwner && matchesStatus;
  });

  const handleResetFilters = () => {
    setFilterText('');
    setFilterOwner('');
    setFilterStatus('');
  };

  const openDisburseModal = (settlement) => {
    setSelectedSettlement(settlement);
    const balance = settlement.payableAmount - settlement.paidAmount;
    setDisburseForm({
      paidAmount: balance > 0 ? balance : 0,
      settlementDate: new Date().toISOString().slice(0, 10)
    });
    setShowModal(true);
  };

  const handleDisburse = async (e) => {
    e.preventDefault();
    try {
      await api.settlements.update(selectedSettlement._id, {
        paidAmount: parseFloat(disburseForm.paidAmount),
        settlementDate: disburseForm.settlementDate
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Calculations (dynamic based on filtered settlements)
  const totalPayable = filteredSettlements.reduce((sum, s) => sum + s.payableAmount, 0);
  const totalPaid = filteredSettlements.reduce((sum, s) => sum + s.paidAmount, 0);
  const totalOutstanding = totalPayable - totalPaid;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* KPI stats */}
      <div className="stats-grid">
        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #3b82f6, #60a5fa)', '--accent-color': '#3b82f6', '--icon-bg': 'rgba(59, 130, 246, 0.15)' }}>
          <div className="stat-info">
            <h3>Disbursement Liabilities</h3>
            <p>₹{totalPayable.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <Landmark size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #10b981, #34d399)', '--accent-color': '#10b981', '--icon-bg': 'rgba(16, 185, 129, 0.15)' }}>
          <div className="stat-info">
            <h3>Disbursed Payouts</h3>
            <p>₹{totalPaid.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f59e0b, #fbbf24)', '--accent-color': '#f59e0b', '--icon-bg': 'rgba(245, 158, 11, 0.15)' }}>
          <div className="stat-info">
            <h3>Outstanding Payouts</h3>
            <p>₹{totalOutstanding.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Fleet Owner Settlement Ledger</h3>

        {/* Dynamic Filters */}
        <div className="filter-bar">
          <div className="filter-group search-group">
            <label>Search Settlements</label>
            <input
              type="text"
              placeholder="Search Owner name, invoice No..."
              value={filterText}
              onChange={e => setFilterText(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <label>Fleet Owner</label>
            <select value={filterOwner} onChange={e => setFilterOwner(e.target.value)}>
              <option value="">All Owners</option>
              {owners.map(o => (
                <option key={o._id} value={o._id}>{o.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Settled">Settled</option>
            </select>
          </div>

          {(filterText || filterOwner || filterStatus) && (
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div className="table-container">
          {settlements.length === 0 ? (
            <p className="no-data">No owner settlements generated yet.</p>
          ) : filteredSettlements.length === 0 ? (
            <p className="no-data">No owner settlements match active filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Owner Name</th>
                  <th>Related Invoice</th>
                  <th>Net Payable (90%)</th>
                  <th>Amount Paid</th>
                  <th>Balance Payout</th>
                  <th>Settled Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSettlements.map(s => {
                  const owner = owners.find(o => o._id === s.ownerId)?.name || 'N/A';
                  const invoice = invoices.find(inv => inv._id === s.invoiceId)?.invoiceNo || 'N/A';
                  const balance = s.payableAmount - s.paidAmount;

                  return (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 600 }}>{owner}</td>
                      <td><span style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>{invoice}</span></td>
                      <td>₹{s.payableAmount.toLocaleString('en-IN')}</td>
                      <td>₹{s.paidAmount.toLocaleString('en-IN')}</td>
                      <td style={{ color: balance > 0 ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>
                        ₹{balance.toLocaleString('en-IN')}
                      </td>
                      <td>{s.settlementDate ? s.settlementDate : '--'}</td>
                      <td>
                        {s.status === 'Settled' ? (
                          <span className="badge badge-success">Settled</span>
                        ) : (
                          <span className="badge badge-warning">Pending</span>
                        )}
                      </td>
                      <td>
                        {balance > 0 ? (
                          <button className="btn btn-primary btn-sm" onClick={() => openDisburseModal(s)}>
                            <DollarSign size={12} /> Disburse Funds
                          </button>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>
                            <Sparkles size={14} /> Account Settled
                          </span>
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

      {/* DISBURSEMENT FUNDS POPUP */}
      {showModal && selectedSettlement && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Disburse Settlement Funds</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleDisburse}>
              <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.01)', padding: '16px', marginBottom: '20px', borderStyle: 'dashed' }}>
                <p><strong>Owner Payable:</strong> ₹{selectedSettlement.payableAmount.toLocaleString('en-IN')}</p>
                <p><strong>Already Settled:</strong> ₹{selectedSettlement.paidAmount.toLocaleString('en-IN')}</p>
                <p style={{ color: 'var(--secondary)' }}><strong>Remaining Balance:</strong> ₹{(selectedSettlement.payableAmount - selectedSettlement.paidAmount).toLocaleString('en-IN')}</p>
              </div>

              <div className="form-group">
                <label>Payout Amount to Disburse (₹)</label>
                <input type="number" required min="1" max={selectedSettlement.payableAmount - selectedSettlement.paidAmount} value={disburseForm.paidAmount} onChange={e => setDisburseForm({ ...disburseForm, paidAmount: parseFloat(e.target.value) || 0 })} />
              </div>

              <div className="form-group">
                <label>Disbursement Date</label>
                <input type="date" required value={disburseForm.settlementDate} onChange={e => setDisburseForm({ ...disburseForm, settlementDate: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Process Disbursal</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
