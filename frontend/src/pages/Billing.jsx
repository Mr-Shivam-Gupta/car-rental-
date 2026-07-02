import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { FileText, Plus, Check, DollarSign, Printer, CreditCard, X } from 'lucide-react';

export default function Billing() {
  const [activeSubTab, setActiveSubTab] = useState('create'); // create | list
  const [slips, setSlips] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);

  // Filter States - Pending Trips
  const [pendingSearchQuery, setPendingSearchQuery] = useState('');
  const [pendingCompanyFilter, setPendingCompanyFilter] = useState('');

  // Filter States - Invoices
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState('');
  const [invoiceCompanyFilter, setInvoiceCompanyFilter] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  
  // Cross-reference data
  const [bookings, setBookings] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [owners, setOwners] = useState([]);

  // Modals & Action States
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Form States
  const [billingForm, setBillingForm] = useState({
    taxableAmount: 0,
    gstRate: 18,
    isOutState: false
  });
  
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    paymentMode: 'Bank Transfer',
    paymentDate: new Date().toISOString().slice(0, 10)
  });

  const fetchData = async () => {
    try {
      const s = await api.dutySlips.list();
      const inv = await api.invoices.list();
      const pay = await api.payments.list();
      
      const b = await api.crud('bookings').list();
      const comp = await api.crud('companies').list();
      const emp = await api.crud('employees').list();
      const v = await api.crud('vehicles').list();
      const dr = await api.crud('drivers').list();
      const own = await api.crud('vehicle-owners').list();

      // Sort slips descending by status
      setSlips(s);
      
      // Sort invoices descending by number
      inv.sort((x, y) => y.invoiceNo.localeCompare(x.invoiceNo));
      setInvoices(inv);
      setPayments(pay);

      setBookings(b);
      setCompanies(comp);
      setEmployees(emp);
      setVehicles(v);
      setDrivers(dr);
      setOwners(own);
    } catch (err) {
      console.error('Failed to load billing metrics:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter & Search logic for Pending Trips
  const filteredPendingSlips = slips.filter(s => s.closingKm && s.status !== 'Invoiced').filter(s => {
    const booking = bookings.find(b => b._id === s.bookingId);
    const companyName = booking ? (companies.find(c => c._id === booking.companyId)?.name || '') : '';
    const vehicle = booking ? (vehicles.find(v => v._id === booking.vehicleId)) : null;
    const vehicleNo = vehicle ? vehicle.vehicleNo : '';
    const slipId = `DS-${s._id.slice(-6).toUpperCase()}`;

    const matchesSearch = pendingSearchQuery === '' ||
      slipId.toLowerCase().includes(pendingSearchQuery.toLowerCase()) ||
      companyName.toLowerCase().includes(pendingSearchQuery.toLowerCase()) ||
      vehicleNo.toLowerCase().includes(pendingSearchQuery.toLowerCase());

    const matchesCompany = pendingCompanyFilter === '' || (booking && booking.companyId === pendingCompanyFilter);

    return matchesSearch && matchesCompany;
  });

  const handleResetPendingFilters = () => {
    setPendingSearchQuery('');
    setPendingCompanyFilter('');
  };

  // Filter & Search logic for Invoices Ledger
  const filteredInvoices = invoices.filter(inv => {
    const duty = slips.find(s => s._id === inv.dutySlipId) || { bookingId: '' };
    const booking = bookings.find(b => b._id === inv.dutySlipId) || bookings.find(b => b._id === duty.bookingId);
    const company = booking ? companies.find(c => c._id === booking.companyId) : null;
    const companyName = company ? company.name : '';

    const matchesSearch = invoiceSearchQuery === '' ||
      inv.invoiceNo.toLowerCase().includes(invoiceSearchQuery.toLowerCase()) ||
      companyName.toLowerCase().includes(invoiceSearchQuery.toLowerCase());

    const matchesCompany = invoiceCompanyFilter === '' || (booking && booking.companyId === invoiceCompanyFilter);
    const matchesStatus = invoiceStatusFilter === '' || inv.status === invoiceStatusFilter;

    return matchesSearch && matchesCompany && matchesStatus;
  });

  const handleResetInvoiceFilters = () => {
    setInvoiceSearchQuery('');
    setInvoiceCompanyFilter('');
    setInvoiceStatusFilter('');
  };

  const openGenerateInvoice = (slip) => {
    setSelectedSlip(slip);
    // Estimate taxable amount: let's do ₹15 per KM run + toll + parking + driver allowance
    const distance = slip.closingKm - slip.openingKm;
    const estimatedTaxable = (distance * 15) + slip.tolls + slip.parking + slip.driverAllowance;
    
    setBillingForm({
      taxableAmount: estimatedTaxable,
      gstRate: 18,
      isOutState: false
    });
    setShowBillingModal(true);
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await api.invoices.create({
        dutySlipId: selectedSlip._id,
        taxableAmount: parseFloat(billingForm.taxableAmount),
        gstRate: parseFloat(billingForm.gstRate),
        isOutState: billingForm.isOutState
      });
      setShowBillingModal(false);
      fetchData();
      setActiveSubTab('list'); // Switch to view generated list
    } catch (err) {
      alert(err.message);
    }
  };

  const openAddPayment = (invoice) => {
    setSelectedInvoice(invoice);
    // Determine remaining balance
    const invoicePayments = payments.filter(p => p.invoiceId === invoice._id);
    const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0);
    const balance = invoice.total - totalPaid;

    setPaymentForm({
      amount: balance > 0 ? balance : 0,
      paymentMode: 'Bank Transfer',
      paymentDate: new Date().toISOString().slice(0, 10)
    });
    setShowPaymentModal(true);
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    try {
      await api.payments.create({
        invoiceId: selectedInvoice._id,
        amount: parseFloat(paymentForm.amount),
        paymentMode: paymentForm.paymentMode,
        paymentDate: paymentForm.paymentDate
      });
      setShowPaymentModal(false);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const getInvoiceBalance = (invoice) => {
    const invoicePayments = payments.filter(p => p.invoiceId === invoice._id);
    const totalPaid = invoicePayments.reduce((sum, p) => sum + p.amount, 0);
    return invoice.total - totalPaid;
  };

  const getInvoiceStatusBadge = (status) => {
    if (status === 'Paid') return <span className="badge badge-success">Fully Paid</span>;
    if (status === 'Partially Paid') return <span className="badge badge-warning">Partial</span>;
    return <span className="badge badge-danger">Unpaid</span>;
  };

  const showPrintPreview = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoicePreview(true);
  };

  const numberToWords = (num) => {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const convert = (n) => {
      if (n < 20) return a[n];
      const digit = n % 10;
      return b[Math.floor(n / 10)] + (digit ? ' ' + a[digit] : '');
    };

    const cleanNum = Math.floor(num);
    if (cleanNum === 0) return 'Zero Rupees Only';

    let str = '';
    const crore = Math.floor(cleanNum / 10000000);
    const lakh = Math.floor((cleanNum % 10000000) / 100000);
    const thousand = Math.floor((cleanNum % 100000) / 1000);
    const hundred = Math.floor((cleanNum % 1000) / 100);
    const remaining = cleanNum % 100;

    if (crore) str += convert(crore) + ' Crore ';
    if (lakh) str += convert(lakh) + ' Lakh ';
    if (thousand) str += convert(thousand) + ' Thousand ';
    if (hundred) str += convert(hundred) + ' Hundred ';
    if (remaining) {
      if (str !== '') str += 'and ';
      str += convert(remaining);
    }

    return str.trim() + ' Rupees Only';
  };

  const handlePrintInvoice = (invoice) => {
    const duty = slips.find(s => s._id === invoice.dutySlipId) || {};
    const booking = bookings.find(b => b._id === invoice.dutySlipId) || bookings.find(b => b._id === duty.bookingId) || {};
    const company = companies.find(c => c._id === booking.companyId) || {};
    const employee = employees.find(emp => emp._id === booking.employeeId) || {};
    const vehicle = vehicles.find(v => v._id === booking.vehicleId) || {};
    const driver = drivers.find(d => d._id === booking.driverId) || {};
    const owner = owners.find(o => o._id === vehicle.ownerId) || {};

    const printWindow = window.open('', '_blank', 'width=850,height=950');

    const invoiceNo = invoice.invoiceNo;
    const invoiceDate = new Date(invoice.createdAt || booking.bookingDate).toLocaleDateString('en-GB');
    const clientName = company.name || 'N/A';
    const clientGst = company.gstNo || 'N/A';
    const passengerName = employee.name || 'N/A';
    const destination = duty.remarks || 'Kawardha';

    const vehicleModel = vehicle.model || 'Ertiga';
    const vehicleNo = vehicle.vehicleNo || 'CG04QD7678';
    
    const openingKm = duty.openingKm || 0;
    const closingKm = duty.closingKm || 0;
    const totalKm = closingKm - openingKm;

    const openingTime = duty.openingTime || '08:00 AM';
    const closingTime = duty.closingTime || '09:30 PM';

    const days = 1;
    const da = duty.driverAllowance || 0;
    const tollParking = (duty.tolls || 0) + (duty.parking || 0);
    const rentalBasic = Math.max(0, invoice.taxableAmount - da);
    const rate = totalKm > 0 ? Math.round(rentalBasic / totalKm) : 15;

    const invoiceTotalWithTolls = invoice.total + tollParking;
    const amountInWords = numberToWords(invoiceTotalWithTolls);

    printWindow.document.write(`
      <html>
        <head>
          <title>Tax Invoice - ${invoiceNo}</title>
          <style>
            body {
              font-family: 'Arial', sans-serif;
              margin: 15px;
              color: black;
              background-color: white;
            }
            .invoice-container {
              border: 1px solid black;
              border-radius: 12px;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
              box-sizing: border-box;
            }
            .top-title {
              text-align: center;
              font-size: 12px;
              font-weight: bold;
              letter-spacing: 1px;
              margin-bottom: 5px;
            }
            .orange-banner {
              background-color: #fcae17;
              text-align: center;
              padding: 10px;
              font-size: 22px;
              font-weight: 900;
              letter-spacing: 0.5px;
              border: 1px solid black;
            }
            .header-details {
              text-align: center;
              font-size: 11px;
              font-weight: bold;
              margin-top: 5px;
              line-height: 1.4;
            }
            
            .header-layout {
              display: grid;
              grid-template-columns: 1fr 1fr;
              align-items: center;
              margin-top: 15px;
              margin-bottom: 10px;
            }
            .car-logo {
              width: 140px;
            }
            .invoice-meta {
              text-align: right;
              font-size: 13px;
              font-weight: bold;
              line-height: 1.6;
            }
            
            .bill-to-box {
              margin: 20px 0;
              font-size: 13px;
              line-height: 1.5;
            }
            .bill-to-box table {
              width: 100%;
            }
            .bill-to-box td {
              vertical-align: top;
            }

            .main-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            .main-table th, .main-table td {
              border: 1px solid black;
              padding: 5px 8px;
              font-size: 11px;
            }
            .main-table th {
              background-color: #00a65a;
              color: white;
              font-weight: bold;
              text-align: center;
            }
            .main-table td {
              text-align: left;
            }
            
            .split-calc {
              display: grid;
              grid-template-columns: 1.1fr 0.9fr;
              gap: 20px;
              margin-bottom: 20px;
            }
            .split-calc table {
              width: 100%;
              border-collapse: collapse;
            }
            .split-calc td {
              border: 1px solid black;
              padding: 5px 8px;
              font-size: 11px;
              height: 20px;
            }
            .split-calc-left td:first-child {
              width: 75%;
              font-weight: bold;
            }
            .split-calc-right td {
              text-align: right;
            }
            .split-calc-right td:first-child {
              width: 40%;
            }
            .split-calc-right td:nth-child(2) {
              width: 25%;
              text-align: center;
            }
            
            .footer-info {
              display: grid;
              grid-template-columns: 1.2fr 0.8fr;
              gap: 20px;
              margin-top: 20px;
              font-size: 11px;
              line-height: 1.4;
            }
            .bank-details {
              font-weight: bold;
            }
            .signatory {
              text-align: right;
              font-weight: bold;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              height: 80px;
            }
            .words-row {
              margin-top: 15px;
              font-size: 12px;
              font-weight: bold;
            }
            
            @media print {
              body {
                margin: 0;
              }
              .invoice-container {
                border: 1px solid black;
                border-radius: 12px;
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <div class="top-title">TAX INVOICE</div>
            <div class="orange-banner">RAJESH TIWARI CAR RENTAL</div>
            <div class="header-details">
              GST: 22AQSPT1817E2ZR, PAN: AQSPT1817E<br/>
              ADARSH NAGAR MOWA RAIPUR (C.G)<br/>
              CONTACT :- 8878999911, 9200880800, 8878116464
            </div>
            
            <div class="header-layout">
              <div>
                <svg class="car-logo" viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg">
                  <path d="M 40 80 Q 50 45 90 40 L 190 35 Q 230 40 250 65 L 270 70 Q 285 75 285 85 L 285 92 Q 285 95 275 95 L 245 95 Q 240 80 220 80 Q 200 80 195 95 L 105 95 Q 100 80 80 80 Q 60 80 55 95 L 35 95 Q 25 95 25 90 L 25 83 Q 25 80 40 80 Z" fill="#d3d3d3" stroke="#000" stroke-width="2"/>
                  <circle cx="80" cy="92" r="16" fill="#000"/>
                  <circle cx="80" cy="92" r="8" fill="#fff"/>
                  <circle cx="220" cy="92" r="16" fill="#000"/>
                  <circle cx="220" cy="92" r="8" fill="#fff"/>
                  <path d="M 95 43 L 140 43 L 140 65 L 90 65 Z" fill="#fff" stroke="#000" stroke-width="1.5"/>
                  <path d="M 150 43 L 195 43 L 190 65 L 150 65 Z" fill="#fff" stroke="#000" stroke-width="1.5"/>
                </svg>
              </div>
              <div class="invoice-meta">
                Invoice No. ${invoiceNo}<br/>
                Invoice Date :-${invoiceDate}
              </div>
            </div>
            
            <div class="bill-to-box">
              <table>
                <tr>
                  <td style="width: 8%;"><strong>Bill TO,</strong></td>
                  <td style="width: 47%;">
                    <div style="font-weight: 900; font-size: 14px;">${clientGst !== 'N/A' ? clientName : 'N/A'}</div>
                    <div style="font-weight: bold; font-size: 12px; margin-top: 4px;">${passengerName}</div>
                  </td>
                  <td style="width: 45%; text-align: right; font-weight: bold;">
                    GST-${clientGst}
                  </td>
                </tr>
              </table>
            </div>
            
            <table class="main-table">
              <thead>
                <tr>
                  <th style="width: 12%;">DATE</th>
                  <th style="width: 53%;">DESCRIPTION</th>
                  <th style="width: 12%;">DAYS/ Hrs</th>
                  <th style="width: 8%;">KM</th>
                  <th style="width: 7%;">RATE</th>
                  <th style="width: 8%;">AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                  <td style="font-weight: bold;">Place Visited - ${destination}</td>
                  <td style="text-align: center;">${days} Day</td>
                  <td style="text-align: center;">${totalKm}</td>
                  <td style="text-align: center;">${rate}</td>
                  <td style="text-align: right; font-weight: bold;">${rentalBasic}</td>
                </tr>
                <tr>
                  <td></td>
                  <td>Vehical - ${vehicleModel}/${vehicleNo}</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td style="text-align: right;">0</td>
                </tr>
                <tr>
                  <td style="text-align: center; font-weight: bold;">${invoiceDate}</td>
                  <td>Opening Reading & Time- ${openingKm}/${openingTime}</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td style="text-align: right;">0</td>
                </tr>
                <tr>
                  <td></td>
                  <td>Closing Reading & Time- ${closingKm}/${closingTime}</td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td style="text-align: right;">0</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td style="text-align: right;">0</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td style="text-align: right;">0</td>
                </tr>
                <tr style="font-weight: bold;">
                  <td colspan="5" style="text-align: right; border: 1px solid black;">Total</td>
                  <td style="text-align: right; border: 1px solid black;">${rentalBasic}</td>
                </tr>
              </tbody>
            </table>
            
            <div class="split-calc">
              <div class="split-calc-left">
                <table>
                  <tr>
                    <td>Rental Charges Basic</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Extra KM Charges (Outstation Charges fixed)</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Extra Hr Charges</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Halting Charges</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Other Charges(DA)</td>
                    <td></td>
                  </tr>
                </table>
              </div>
              <div class="split-calc-right">
                <table>
                  <tr>
                    <td></td>
                    <td></td>
                    <td>0</td>
                  </tr>
                  <tr>
                    <td></td>
                    <td></td>
                    <td>0</td>
                  </tr>
                  <tr>
                    <td></td>
                    <td></td>
                    <td>0</td>
                  </tr>
                  <tr>
                    <td></td>
                    <td></td>
                    <td>0</td>
                  </tr>
                  <tr>
                    <td style="text-align: center;">${da}</td>
                    <td style="text-align: center;">1</td>
                    <td>${da}</td>
                  </tr>
                  <tr style="font-weight: bold; background-color: #f2f2f2;">
                    <td colspan="2" style="text-align: right;">Taxable value</td>
                    <td>${invoice.taxableAmount}</td>
                  </tr>
                  ${invoice.igst > 0 ? `
                    <tr>
                      <td colspan="2" style="text-align: right; font-weight: bold;">IGST ${invoice.gstRate}%</td>
                      <td>${invoice.igst}</td>
                    </tr>
                  ` : `
                    <tr>
                      <td colspan="2" style="text-align: right; font-weight: bold;">SGST ${invoice.gstRate / 2}%</td>
                      <td>${invoice.sgst}</td>
                    </tr>
                    <tr>
                      <td colspan="2" style="text-align: right; font-weight: bold;">CGST ${invoice.gstRate / 2}%</td>
                      <td>${invoice.cgst}</td>
                    </tr>
                  `}
                  <tr>
                    <td colspan="2" style="text-align: right; font-weight: bold;">Toll/parking</td>
                    <td>${tollParking}</td>
                  </tr>
                  <tr style="font-weight: bold; font-size: 12px; background-color: #e2e2e2;">
                    <td colspan="2" style="text-align: right;">TOTAL</td>
                    <td>${invoiceTotalWithTolls}</td>
                  </tr>
                </table>
              </div>
            </div>
            
            <div class="footer-info">
              <div class="bank-details">
                RAJESH TIWARI CAR RENTAL<br/>
                BANK NAME- AXIS BANK LTD<br/>
                A/C NO- 922020032767004<br/>
                IFSC CODE :- UTIB0004132<br/>
                ACCOUNT TYPE :- CURRENT ACCOUNT
              </div>
              <div class="signatory">
                <div>For</div>
                <div style="font-size: 12px; font-weight: 900; text-decoration: underline;">Rajesh Tiwari Car Rental</div>
              </div>
            </div>
            
            <div class="words-row">
              Amount in word- <span style="font-size: 13px; text-decoration: underline; font-family: monospace;">${amountInWords}</span>
            </div>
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
      
      {/* Sub tabs navigation */}
      <div className="flex-between">
        <div className="tabs-container" style={{ marginBottom: 0, borderBottom: 'none' }}>
          <button className={`tab-btn ${activeSubTab === 'create' ? 'active' : ''}`} onClick={() => setActiveSubTab('create')}>
            Pending Trips ({slips.filter(item => item.closingKm && item.status !== 'Invoiced').length})
          </button>
          <button className={`tab-btn ${activeSubTab === 'list' ? 'active' : ''}`} onClick={() => setActiveSubTab('list')}>
            GST Invoices ({invoices.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'create' && (
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Completed Trips Awaiting Billing</h3>
          
          {/* Dynamic Filters - Pending */}
          <div className="filter-bar">
            <div className="filter-group search-group">
              <label>Search Pending Trips</label>
              <input
                type="text"
                placeholder="Search Duty Slip ID, Customer Name, Vehicle..."
                value={pendingSearchQuery}
                onChange={e => setPendingSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="filter-group">
              <label>Corporate Client</label>
              <select value={pendingCompanyFilter} onChange={e => setPendingCompanyFilter(e.target.value)}>
                <option value="">All Companies</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {(pendingSearchQuery || pendingCompanyFilter) && (
              <button className="btn-filter-reset" onClick={handleResetPendingFilters}>
                <X size={14} /> Reset
              </button>
            )}
          </div>

          <div className="table-container">
            {slips.filter(item => item.closingKm && item.status !== 'Invoiced').length === 0 ? (
              <p className="no-data">No pending completed trips to bill.</p>
            ) : filteredPendingSlips.length === 0 ? (
              <p className="no-data">No pending trips match active filters.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Duty Slip ID</th>
                    <th>Customer Name</th>
                    <th>Vehicle Details</th>
                    <th>Distance Travelled</th>
                    <th>Extras (Toll/DA)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPendingSlips.map(s => {
                    const booking = bookings.find(b => b._id === s.bookingId);
                    const company = booking ? companies.find(c => c._id === booking.companyId)?.name : 'N/A';
                    const vehicle = booking ? vehicles.find(v => v._id === booking.vehicleId) : null;
                    const distance = s.closingKm - s.openingKm;
                    
                    return (
                      <tr key={s._id}>
                        <td style={{ fontWeight: 600 }}>DS-{s._id.slice(-6).toUpperCase()}</td>
                        <td>{company}</td>
                        <td>{vehicle ? `${vehicle.vehicleNo} (${vehicle.model})` : 'N/A'}</td>
                        <td>{distance} KM</td>
                        <td>₹{s.tolls + s.parking + s.driverAllowance}</td>
                        <td>
                          <button className="btn btn-primary btn-sm" onClick={() => openGenerateInvoice(s)}>
                            <FileText size={12} /> Generate Invoice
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
      )}

      {activeSubTab === 'list' && (
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Invoices Ledger</h3>

          {/* Dynamic Filters - Invoices */}
          <div className="filter-bar">
            <div className="filter-group search-group">
              <label>Search Invoices</label>
              <input
                type="text"
                placeholder="Search Invoice No, Billed Customer..."
                value={invoiceSearchQuery}
                onChange={e => setInvoiceSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="filter-group">
              <label>Billed Customer</label>
              <select value={invoiceCompanyFilter} onChange={e => setInvoiceCompanyFilter(e.target.value)}>
                <option value="">All Customers</option>
                {companies.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Status</label>
              <select value={invoiceStatusFilter} onChange={e => setInvoiceStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Paid">Fully Paid</option>
                <option value="Partially Paid">Partial</option>
                <option value="Unpaid">Unpaid</option>
              </select>
            </div>

            {(invoiceSearchQuery || invoiceCompanyFilter || invoiceStatusFilter) && (
              <button className="btn-filter-reset" onClick={handleResetInvoiceFilters}>
                <X size={14} /> Reset
              </button>
            )}
          </div>

          <div className="table-container">
            {invoices.length === 0 ? (
              <p className="no-data">No invoices generated yet.</p>
            ) : filteredInvoices.length === 0 ? (
              <p className="no-data">No invoices match active filters.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Invoice No</th>
                    <th>Billed Customer</th>
                    <th>Taxable Amt</th>
                    <th>Taxes (GST)</th>
                    <th>Total Invoice</th>
                    <th>Balance Due</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map(inv => {
                    const duty = slips.find(s => s._id === inv.dutySlipId) || { bookingId: '' };
                    const booking = bookings.find(b => b._id === inv.dutySlipId) || bookings.find(b => b._id === duty.bookingId);
                    const companyName = booking ? companies.find(c => c._id === booking.companyId)?.name : 'N/A';
                    
                    const taxValue = inv.cgst + inv.sgst + inv.igst;
                    const balance = getInvoiceBalance(inv);

                    return (
                      <tr key={inv._id}>
                        <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>{inv.invoiceNo}</td>
                        <td>{companyName}</td>
                        <td>₹{inv.taxableAmount.toLocaleString('en-IN')}</td>
                        <td>₹{taxValue.toLocaleString('en-IN')} ({inv.gstRate}%)</td>
                        <td style={{ fontWeight: 600 }}>₹{inv.total.toLocaleString('en-IN')}</td>
                        <td style={{ color: balance > 0 ? 'var(--danger)' : 'var(--success)' }}>
                          ₹{balance.toLocaleString('en-IN')}
                        </td>
                        <td>{getInvoiceStatusBadge(inv.status)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => showPrintPreview(inv)} title="Preview Invoice">
                              <Printer size={12} /> View
                            </button>
                            {balance > 0 && (
                              <button className="btn btn-primary btn-sm" onClick={() => openAddPayment(inv)}>
                                <CreditCard size={12} /> Log Payment
                              </button>
                            )}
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
      )}

      {/* GENERATE BILLING INVOICE MODAL */}
      {showBillingModal && selectedSlip && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Generate GST Invoice</h2>
              <button className="modal-close" onClick={() => setShowBillingModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleCreateInvoice}>
              <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.01)', padding: '16px', marginBottom: '20px', borderStyle: 'dashed' }}>
                <p><strong>Duty Slip:</strong> DS-{selectedSlip._id.slice(-6).toUpperCase()}</p>
                <p><strong>Distance Run:</strong> {selectedSlip.closingKm - selectedSlip.openingKm} KM</p>
                <p><strong>Incidental Costs:</strong> ₹{selectedSlip.tolls + selectedSlip.parking + selectedSlip.driverAllowance} (Tolls, Parking, DA)</p>
              </div>

              <div className="form-group">
                <label>Taxable Amount (Excluding GST) (₹)</label>
                <input type="number" required min="1" value={billingForm.taxableAmount} onChange={e => setBillingForm({ ...billingForm, taxableAmount: parseFloat(e.target.value) || 0 })} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Auto-filled using ₹15/KM + incidentals. Adjust if contracted differently.</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>GST Rate %</label>
                  <select value={billingForm.gstRate} onChange={e => setBillingForm({ ...billingForm, gstRate: parseInt(e.target.value) })}>
                    <option value="5">5% (Transport standard)</option>
                    <option value="12">12%</option>
                    <option value="18">18% (Standard Services)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Interstate Billing?</label>
                  <select value={billingForm.isOutState ? 'true' : 'false'} onChange={e => setBillingForm({ ...billingForm, isOutState: e.target.value === 'true' })}>
                    <option value="false">Intrastate (CGST + SGST)</option>
                    <option value="true">Interstate (IGST)</option>
                  </select>
                </div>
              </div>

              {/* Real-time Calculation Box */}
              <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <div className="flex-between">
                  <span>Taxable Base:</span>
                  <span>₹{billingForm.taxableAmount}</span>
                </div>
                {!billingForm.isOutState ? (
                  <>
                    <div className="flex-between" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <span>CGST ({billingForm.gstRate / 2}%):</span>
                      <span>₹{(billingForm.taxableAmount * (billingForm.gstRate / 200)).toFixed(2)}</span>
                    </div>
                    <div className="flex-between" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <span>SGST ({billingForm.gstRate / 2}%):</span>
                      <span>₹{(billingForm.taxableAmount * (billingForm.gstRate / 200)).toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex-between" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <span>IGST ({billingForm.gstRate}%):</span>
                    <span>₹{(billingForm.taxableAmount * (billingForm.gstRate / 100)).toFixed(2)}</span>
                  </div>
                )}
                <hr style={{ border: 'none', borderTop: '1px solid var(--border-glass)' }} />
                <div className="flex-between" style={{ fontWeight: 700, fontSize: '1.1rem' }}>
                  <span>Total Payable:</span>
                  <span>₹{(billingForm.taxableAmount * (1 + billingForm.gstRate / 100)).toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBillingModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Publish GST Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD CUSTOMER PAYMENT MODAL */}
      {showPaymentModal && selectedInvoice && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Record Payment Received</h2>
              <button className="modal-close" onClick={() => setShowPaymentModal(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleAddPayment}>
              <div className="form-group">
                <label>Amount Received (₹)</label>
                <input type="number" required min="1" max={getInvoiceBalance(selectedInvoice)} value={paymentForm.amount} onChange={e => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Max balance due: ₹{getInvoiceBalance(selectedInvoice)}</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select value={paymentForm.paymentMode} onChange={e => setPaymentForm({ ...paymentForm, paymentMode: e.target.value })}>
                    <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                    <option value="GPay/UPI">GPay/UPI</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Payment Date</label>
                  <input type="date" required value={paymentForm.paymentDate} onChange={e => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Log Payment Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILED DIGITAL INVOICE PREVIEW MODAL */}
      {showInvoicePreview && selectedInvoice && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '750px', background: '#fff', color: '#333' }}>
            <div className="modal-header" style={{ borderBottom: '2px solid #ddd', paddingBottom: '12px' }}>
              <h2 className="modal-title" style={{ color: 'var(--bg-primary)' }}>Tax Invoice</h2>
              <button className="modal-close" style={{ color: '#666' }} onClick={() => setShowInvoicePreview(false)}>&times;</button>
            </div>
            
            <div id="printable-invoice" style={{ padding: '20px 0', fontFamily: 'monospace', fontSize: '0.9rem' }}>
              
              {/* Invoice Header details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', margin: 0, fontWeight: 'bold' }}>ROYAL CAR RENTALS</h3>
                  <p style={{ margin: '4px 0', color: '#666' }}>102, Metro Terminal, Mumbai</p>
                  <p style={{ margin: '4px 0', color: '#666' }}>GSTIN: 27AABCR1234F1Z1</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: '2px 0' }}><strong>Invoice No:</strong> {selectedInvoice.invoiceNo}</p>
                  <p style={{ margin: '2px 0' }}><strong>Date:</strong> {new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
                  <p style={{ margin: '2px 0' }}><strong>Status:</strong> <span style={{ textTransform: 'uppercase', fontWeight: 'bold', color: selectedInvoice.status === 'Paid' ? 'green' : 'red' }}>{selectedInvoice.status}</span></p>
                </div>
              </div>

              {/* Bill To Info */}
              <div style={{ marginBottom: '30px', border: '1px solid #ddd', padding: '12px', borderRadius: '4px' }}>
                <strong style={{ display: 'block', marginBottom: '6px' }}>BILLED TO:</strong>
                {(() => {
                  const duty = slips.find(s => s._id === selectedInvoice.dutySlipId) || { bookingId: '' };
                  const booking = bookings.find(b => b._id === selectedInvoice.dutySlipId) || bookings.find(b => b._id === duty.bookingId);
                  const company = booking ? companies.find(c => c._id === booking.companyId) : null;
                  
                  if (!company) return <p style={{ margin: 0 }}>Corporate Client</p>;
                  return (
                    <>
                      <p style={{ margin: '2px 0', fontWeight: 'bold' }}>{company.name}</p>
                      <p style={{ margin: '2px 0', color: '#555' }}>GSTIN: {company.gstNo}</p>
                      <p style={{ margin: '2px 0', color: '#555' }}>Address: {company.address}</p>
                    </>
                  );
                })()}
              </div>

              {/* Items Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #333' }}>
                    <th style={{ color: '#333', background: '#f5f5f5', padding: '10px' }}>Description</th>
                    <th style={{ color: '#333', background: '#f5f5f5', padding: '10px', textAlign: 'right' }}>Taxable Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ color: '#333', padding: '12px' }}>
                      Corporate Passenger Vehicle Hire Charges<br />
                      <span style={{ fontSize: '0.8rem', color: '#777' }}>
                        Duty Slip Ref: DS-{selectedInvoice.dutySlipId.slice(-6).toUpperCase()}
                      </span>
                    </td>
                    <td style={{ color: '#333', padding: '12px', textAlign: 'right' }}>₹{selectedInvoice.taxableAmount.toFixed(2)}</td>
                  </tr>
                  
                  {/* Tax Lines */}
                  {selectedInvoice.igst > 0 ? (
                    <tr>
                      <td style={{ color: '#666', padding: '6px 12px', textAlign: 'right' }}>IGST ({selectedInvoice.gstRate}%)</td>
                      <td style={{ color: '#333', padding: '6px 12px', textAlign: 'right' }}>₹{selectedInvoice.igst.toFixed(2)}</td>
                    </tr>
                  ) : (
                    <>
                      <tr>
                        <td style={{ color: '#666', padding: '6px 12px', textAlign: 'right' }}>CGST ({selectedInvoice.gstRate / 2}%)</td>
                        <td style={{ color: '#333', padding: '6px 12px', textAlign: 'right' }}>₹{selectedInvoice.cgst.toFixed(2)}</td>
                      </tr>
                      <tr>
                        <td style={{ color: '#666', padding: '6px 12px', textAlign: 'right' }}>SGST ({selectedInvoice.gstRate / 2}%)</td>
                        <td style={{ color: '#333', padding: '6px 12px', textAlign: 'right' }}>₹{selectedInvoice.sgst.toFixed(2)}</td>
                      </tr>
                    </>
                  )}
                  
                  <tr style={{ borderTop: '2px solid #333', fontWeight: 'bold' }}>
                    <td style={{ color: '#333', padding: '12px', textAlign: 'right', fontSize: '1rem' }}>GRAND TOTAL</td>
                    <td style={{ color: '#333', padding: '12px', textAlign: 'right', fontSize: '1rem' }}>₹{selectedInvoice.total.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              {/* Payments History */}
              {payments.filter(p => p.invoiceId === selectedInvoice._id).length > 0 && (
                <div style={{ marginTop: '20px', borderTop: '1px dotted #ccc', paddingTop: '10px' }}>
                  <strong>PAYMENT ENTRIES LOGGED:</strong>
                  <ul style={{ paddingLeft: '20px', marginTop: '6px', color: '#555' }}>
                    {payments.filter(p => p.invoiceId === selectedInvoice._id).map((p, idx) => (
                      <li key={p._id}>₹{p.amount} received via {p.paymentMode} on {p.paymentDate}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid #ddd', paddingTop: '16px' }}>
              <button className="btn btn-secondary" onClick={() => setShowInvoicePreview(false)}>Close Preview</button>
              <button className="btn btn-primary" onClick={() => handlePrintInvoice(selectedInvoice)}>
                <Printer size={16} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
