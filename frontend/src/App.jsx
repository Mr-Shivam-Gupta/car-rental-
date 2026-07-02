import React, { useState, useEffect } from 'react';
import { api } from './api';
import Dashboard from './pages/Dashboard';
import Masters from './pages/Masters';
import Bookings from './pages/Bookings';
import DutySlips from './pages/DutySlips';
import Billing from './pages/Billing';
import Settlements from './pages/Settlements';
import Expenses from './pages/Expenses';

import {
  LayoutDashboard,
  Database,
  CalendarDays,
  FileSignature,
  FileSpreadsheet,
  Coins,
  Receipt,
  LogOut,
  Car
} from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(api.isAuthenticated());
  const [activePage, setActivePage] = useState('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(api.getUser());
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await api.login(username, password);
      setIsAuthenticated(true);
      setUser(data.user);
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
    }
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setUser(null);
    setActivePage('dashboard');
  };

  if (!isAuthenticated) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-logo">
            <Car size={36} style={{ display: 'inline-block', marginRight: '10px', verticalAlign: 'middle' }} />
            <span>RENTAL HUB</span>
          </div>
          <p className="login-subtitle">Corporate Fleet Management Portal</p>
          
          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label>Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="e.g. admin"
              />
            </div>
            
            <div className="form-group" style={{ textAlign: 'left' }}>
              <label>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '16px', fontWeight: 500 }}>
                {error}
              </p>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Access Dashboard
            </button>
          </form>
          <p style={{ marginTop: '20px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Tip: Try username: <strong>admin</strong> & password: <strong>adminpassword</strong>
          </p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard />;
      case 'masters': return <Masters />;
      case 'bookings': return <Bookings />;
      case 'dutySlips': return <DutySlips />;
      case 'billing': return <Billing />;
      case 'settlements': return <Settlements />;
      case 'expenses': return <Expenses />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard': return 'Dashboard Overview';
      case 'masters': return 'Core Master Records';
      case 'bookings': return 'Corporate Bookings Panel';
      case 'dutySlips': return 'Duty Slips Ledger';
      case 'billing': return 'GST Billing & Invoices';
      case 'settlements': return 'Owner Settlements Payouts';
      case 'expenses': return 'Fleet Expense Logs';
      default: return 'Portal';
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Car size={28} />
          <span>RENTAL HUB</span>
        </div>
        
        <ul className="sidebar-menu">
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActivePage('dashboard')}
            >
              <LayoutDashboard size={18} /> Dashboard
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'masters' ? 'active' : ''}`}
              onClick={() => setActivePage('masters')}
            >
              <Database size={18} /> Master Tables
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'bookings' ? 'active' : ''}`}
              onClick={() => setActivePage('bookings')}
            >
              <CalendarDays size={18} /> Trip Bookings
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'dutySlips' ? 'active' : ''}`}
              onClick={() => setActivePage('dutySlips')}
            >
              <FileSignature size={18} /> Duty Slips
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'billing' ? 'active' : ''}`}
              onClick={() => setActivePage('billing')}
            >
              <Receipt size={18} /> Billing & GST
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'settlements' ? 'active' : ''}`}
              onClick={() => setActivePage('settlements')}
            >
              <Coins size={18} /> Settlements
            </span>
          </li>
          
          <li className="sidebar-item">
            <span
              className={`sidebar-link ${activePage === 'expenses' ? 'active' : ''}`}
              onClick={() => setActivePage('expenses')}
            >
              <FileSpreadsheet size={18} /> Expenses
            </span>
          </li>
        </ul>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">
              {user?.username?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user?.username}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role}</p>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ width: '100%', marginTop: '8px' }}>
            <LogOut size={14} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main className="main-content">
        <header className="header">
          <div className="header-title">
            <h1>{getPageTitle()}</h1>
            <p>Welcome back, {user?.username || 'Guest'}. Manage your logistics network.</p>
          </div>
        </header>

        {/* Dynamic page container */}
        <div style={{ flex: 1 }}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
