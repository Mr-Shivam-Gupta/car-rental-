const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const controllers = require('../controllers');

// --- Auth Routes ---
router.post('/auth/login', controllers.login);
router.post('/auth/register', controllers.register);

// --- Company Routes ---
router.get('/companies', auth, controllers.getCompanies);
router.post('/companies', auth, controllers.createCompany);
router.put('/companies/:id', auth, controllers.updateCompany);
router.delete('/companies/:id', auth, controllers.deleteCompany);

// --- Employee Routes ---
router.get('/employees', auth, controllers.getEmployees);
router.post('/employees', auth, controllers.createEmployee);
router.put('/employees/:id', auth, controllers.updateEmployee);
router.delete('/employees/:id', auth, controllers.deleteEmployee);

// --- Vehicle Owner Routes ---
router.get('/vehicle-owners', auth, controllers.getVehicleOwners);
router.post('/vehicle-owners', auth, controllers.createVehicleOwner);
router.put('/vehicle-owners/:id', auth, controllers.updateVehicleOwner);
router.delete('/vehicle-owners/:id', auth, controllers.deleteVehicleOwner);

// --- Vehicle Routes ---
router.get('/vehicles', auth, controllers.getVehicles);
router.post('/vehicles', auth, controllers.createVehicle);
router.put('/vehicles/:id', auth, controllers.updateVehicle);
router.delete('/vehicles/:id', auth, controllers.deleteVehicle);

// --- Driver Routes ---
router.get('/drivers', auth, controllers.getDrivers);
router.post('/drivers', auth, controllers.createDriver);
router.put('/drivers/:id', auth, controllers.updateDriver);
router.delete('/drivers/:id', auth, controllers.deleteDriver);

// --- Booking Routes ---
router.get('/bookings', auth, controllers.getBookings);
router.post('/bookings', auth, controllers.createBooking);
router.put('/bookings/:id', auth, controllers.updateBooking);
router.delete('/bookings/:id', auth, controllers.deleteBooking);

// --- Duty Slip Routes ---
router.get('/duty-slips', auth, controllers.getDutySlips);
router.put('/duty-slips/:id', auth, controllers.updateDutySlip);

// --- Invoice Routes ---
router.get('/invoices', auth, controllers.getInvoices);
router.post('/invoices', auth, controllers.createInvoice);

// --- Payment Routes ---
router.get('/payments', auth, controllers.getPayments);
router.post('/payments', auth, controllers.createPayment);

// --- Settlement Routes ---
router.get('/settlements', auth, controllers.getSettlements);
router.put('/settlements/:id', auth, controllers.updateSettlement);

// --- Expense Routes ---
router.get('/expenses', auth, controllers.getExpenses);
router.post('/expenses', auth, controllers.createExpense);
router.delete('/expenses/:id', auth, controllers.deleteExpense);

// --- Dashboard & System Routes ---
router.get('/dashboard/stats', auth, controllers.getDashboardStats);
router.get('/dashboard/audit-logs', auth, controllers.getAuditLogs);

module.exports = router;
