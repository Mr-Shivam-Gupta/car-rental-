import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { DollarSign, FileText, Calendar, Car, Activity, TrendingUp, AlertCircle, X } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    revenue: 0,
    pendingInvoices: 0,
    activeBookings: 0,
    totalVehicles: 0,
    totalExpenses: 0,
    profit: 0
  });
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedAction, setSelectedAction] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await api.dashboard.getStats();
        const logsData = await api.dashboard.getAuditLogs();
        setStats(statsData);
        setLogs(logsData);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="no-data">Loading Dashboard Analytics...</div>;
  }

  // Get unique modules and actions dynamically for filtering options
  const modules = [...new Set(logs.map(log => log.module))].filter(Boolean).sort();
  const actions = [...new Set(logs.map(log => log.action))].filter(Boolean).sort();

  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchQuery === '' || 
      (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.action && log.action.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.module && log.module.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesModule = selectedModule === '' || log.module === selectedModule;
    const matchesAction = selectedAction === '' || log.action === selectedAction;
    
    return matchesSearch && matchesModule && matchesAction;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedModule('');
    setSelectedAction('');
  };

  // Calculate profit margin percentage
  const profitMargin = stats.revenue > 0 ? ((stats.profit / stats.revenue) * 100).toFixed(1) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #8b5cf6, #ec4899)', '--accent-color': '#8b5cf6', '--icon-bg': 'rgba(139, 92, 246, 0.15)' }}>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p>₹{stats.revenue.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-icon">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #f43f5e, #fb7185)', '--accent-color': '#f43f5e', '--icon-bg': 'rgba(244, 63, 94, 0.15)' }}>
          <div className="stat-info">
            <h3>Pending Invoices</h3>
            <p>{stats.pendingInvoices}</p>
          </div>
          <div className="stat-icon">
            <FileText size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #06b6d4, #3b82f6)', '--accent-color': '#06b6d4', '--icon-bg': 'rgba(6, 182, 212, 0.15)' }}>
          <div className="stat-info">
            <h3>Active Bookings</h3>
            <p>{stats.activeBookings}</p>
          </div>
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
        </div>

        <div className="glass-card stat-card" style={{ '--accent-gradient': 'linear-gradient(90deg, #10b981, #34d399)', '--accent-color': '#10b981', '--icon-bg': 'rgba(16, 185, 129, 0.15)' }}>
          <div className="stat-info">
            <h3>Fleet Count</h3>
            <p>{stats.totalVehicles}</p>
          </div>
          <div className="stat-icon">
            <Car size={24} />
          </div>
        </div>
      </div>

      {/* Main Grid: Revenue chart and Fleet utilization */}
      <div className="grid-2">
        {/* SVG Analytics Chart */}
        <div className="glass-card">
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Financial Health</h2>
            <div className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <TrendingUp size={12} /> {profitMargin}% Margin
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', margin: '20px 0', textAlign: 'center' }}>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Revenue</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--secondary)' }}>₹{stats.revenue}</p>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-glass)' }}></div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Expenses</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--danger)' }}>₹{stats.totalExpenses}</p>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-glass)' }}></div>
            <div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Net Profit</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success)' }}>₹{stats.profit}</p>
            </div>
          </div>

          {/* Simple premium SVG graph showing trend */}
          <div style={{ padding: '10px 0' }}>
            <svg viewBox="0 0 400 100" className="mini-chart">
              <defs>
                <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 80 Q 80 50 160 70 T 320 20 T 400 30"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3"
              />
              <path
                d="M 0 80 Q 80 50 160 70 T 320 20 T 400 30 L 400 100 L 0 100 Z"
                fill="url(#chart-grad)"
              />
              <line x1="0" y1="80" x2="400" y2="80" stroke="rgba(15,23,42,0.08)" strokeDasharray="4" />
              <line x1="0" y1="50" x2="400" y2="50" stroke="rgba(15,23,42,0.08)" strokeDasharray="4" />
              <line x1="0" y1="20" x2="400" y2="20" stroke="rgba(15,23,42,0.08)" strokeDasharray="4" />
            </svg>
          </div>
        </div>

        {/* Fleet Utilization Progress */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '16px' }}>Fleet Utilization</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div className="flex-between">
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Corporate Bookings</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>82%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '82%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between">
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Vehicle Availability</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>74%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '74%', background: 'linear-gradient(90deg, var(--secondary), var(--success))' }}></div>
              </div>
            </div>

            <div>
              <div className="flex-between">
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Settled Accounts</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>91%</span>
              </div>
              <div className="progress-bar-container">
                <div className="progress-bar-fill" style={{ width: '91%', background: 'linear-gradient(90deg, var(--primary), var(--success))' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Activity & Logs */}
      <div className="glass-card">
        <div className="flex-between" style={{ marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} className="text-secondary" /> System Activity Logs
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Showing {filteredLogs.length} of {logs.length} logs</span>
        </div>

        {/* Dynamic Filters */}
        <div className="filter-bar">
          <div className="filter-group search-group">
            <label>Search details / actions</label>
            <input 
              type="text" 
              placeholder="Type to search logs..." 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
            />
          </div>
          
          <div className="filter-group">
            <label>Filter by Module</label>
            <select value={selectedModule} onChange={e => setSelectedModule(e.target.value)}>
              <option value="">All Modules</option>
              {modules.map(mod => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Filter by Action</label>
            <select value={selectedAction} onChange={e => setSelectedAction(e.target.value)}>
              <option value="">All Actions</option>
              {actions.map(act => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          {(searchQuery || selectedModule || selectedAction) && (
            <button className="btn-filter-reset" onClick={handleResetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>

        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border-glass)', borderRadius: '12px' }}>
          {filteredLogs.length === 0 ? (
            <div className="no-data">No system logs match active filters.</div>
          ) : (
            <table style={{ border: 'none' }}>
              <thead>
                <tr>
                  <th style={{ padding: '10px 16px', fontSize: '0.8rem' }}>Time</th>
                  <th style={{ padding: '10px 16px', fontSize: '0.8rem' }}>Module</th>
                  <th style={{ padding: '10px 16px', fontSize: '0.8rem' }}>Action</th>
                  <th style={{ padding: '10px 16px', fontSize: '0.8rem' }}>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td style={{ padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '0.85rem' }}>
                      <span className="badge badge-info" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>
                        {log.module}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '0.85rem', fontWeight: 600 }}>
                      {log.action}
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
