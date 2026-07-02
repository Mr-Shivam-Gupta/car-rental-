const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const {
  User, Company, Employee, VehicleOwner, Vehicle,
  Driver, Booking, DutySlip, Invoice, Payment,
  Settlement, Expense, AuditLog
} = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'car_rental_super_secret_jwt_key';

// Helper to write audit logs
const logActivity = async (userId, action, module, details) => {
  try {
    await AuditLog.create({ userId: userId || 'System', action, module, details });
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};

// --- AUTH CONTROLLERS ---

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    let user = await User.findOne({ username });
    if (!user) {
      // Seed default admin if no users exist in database
      const userCount = await User.countDocuments();
      if (userCount === 0 && username === 'admin') {
        const hashedPassword = await bcrypt.hash('adminpassword', 10);
        user = await User.create({
          username: 'admin',
          password: hashedPassword,
          role: 'Admin'
        });
      } else {
        return res.status(400).json({ message: 'Invalid credentials' });
      }
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    await logActivity(user._id, 'Login', 'Auth', `User ${username} logged in`);

    res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  const { username, password, role } = req.body;
  try {
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashedPassword, role: role || 'Admin' });
    await logActivity(req.user?.id, 'Create', 'User', `Registered user ${username}`);

    res.status(201).json({ message: 'User registered successfully', user: { id: user._id, username: user.username } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// --- CRUD FOR MASTERS ---

// Companies
exports.getCompanies = async (req, res) => {
  try { res.json(await Company.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createCompany = async (req, res) => {
  try {
    const item = await Company.create(req.body);
    await logActivity(req.user?.id, 'Create', 'Company', `Created company ${item.name}`);
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateCompany = async (req, res) => {
  try {
    const item = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logActivity(req.user?.id, 'Update', 'Company', `Updated company ${item?.name}`);
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteCompany = async (req, res) => {
  try {
    await Company.findByIdAndDelete(req.params.id);
    await logActivity(req.user?.id, 'Delete', 'Company', `Deleted company ID: ${req.params.id}`);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Employees
exports.getEmployees = async (req, res) => {
  try { res.json(await Employee.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createEmployee = async (req, res) => {
  try {
    const item = await Employee.create(req.body);
    await logActivity(req.user?.id, 'Create', 'Employee', `Created employee ${item.name}`);
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateEmployee = async (req, res) => {
  try {
    const item = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logActivity(req.user?.id, 'Update', 'Employee', `Updated employee ${item?.name}`);
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteEmployee = async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    await logActivity(req.user?.id, 'Delete', 'Employee', `Deleted employee ID: ${req.params.id}`);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Vehicle Owners
exports.getVehicleOwners = async (req, res) => {
  try { res.json(await VehicleOwner.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createVehicleOwner = async (req, res) => {
  try {
    const item = await VehicleOwner.create(req.body);
    await logActivity(req.user?.id, 'Create', 'VehicleOwner', `Created vehicle owner ${item.name}`);
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateVehicleOwner = async (req, res) => {
  try {
    const item = await VehicleOwner.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logActivity(req.user?.id, 'Update', 'VehicleOwner', `Updated vehicle owner ${item?.name}`);
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteVehicleOwner = async (req, res) => {
  try {
    await VehicleOwner.findByIdAndDelete(req.params.id);
    await logActivity(req.user?.id, 'Delete', 'VehicleOwner', `Deleted owner ID: ${req.params.id}`);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Vehicles
exports.getVehicles = async (req, res) => {
  try { res.json(await Vehicle.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createVehicle = async (req, res) => {
  try {
    const item = await Vehicle.create(req.body);
    await logActivity(req.user?.id, 'Create', 'Vehicle', `Created vehicle ${item.vehicleNo}`);
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateVehicle = async (req, res) => {
  try {
    const item = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logActivity(req.user?.id, 'Update', 'Vehicle', `Updated vehicle ${item?.vehicleNo}`);
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteVehicle = async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    await logActivity(req.user?.id, 'Delete', 'Vehicle', `Deleted vehicle ID: ${req.params.id}`);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// Drivers
exports.getDrivers = async (req, res) => {
  try { res.json(await Driver.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createDriver = async (req, res) => {
  try {
    const item = await Driver.create(req.body);
    await logActivity(req.user?.id, 'Create', 'Driver', `Created driver ${item.name}`);
    res.status(201).json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateDriver = async (req, res) => {
  try {
    const item = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logActivity(req.user?.id, 'Update', 'Driver', `Updated driver ${item?.name}`);
    res.json(item);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteDriver = async (req, res) => {
  try {
    await Driver.findByIdAndDelete(req.params.id);
    await logActivity(req.user?.id, 'Delete', 'Driver', `Deleted driver ID: ${req.params.id}`);
    res.json({ message: 'Deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- BOOKINGS MODULE ---

exports.getBookings = async (req, res) => {
  try { res.json(await Booking.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.createBooking = async (req, res) => {
  try {
    const booking = await Booking.create({ ...req.body, status: 'Assigned' });

    // Automatically create a Draft Duty Slip when booking is created
    const dutySlip = await DutySlip.create({
      bookingId: booking._id,
      openingKm: req.body.openingKm || 0,
      openingTime: req.body.openingTime || new Date().toLocaleTimeString(),
      closingKm: null,
      closingTime: null,
      status: 'Draft'
    });

    // Set Driver status to OnDuty
    if (booking.driverId) {
      await Driver.findByIdAndUpdate(booking.driverId, { status: 'OnDuty' });
    }

    await logActivity(req.user?.id, 'Create', 'Booking', `Created booking ID: ${booking._id}`);
    res.status(201).json({ booking, dutySlip });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (booking && booking.driverId) {
      await Driver.findByIdAndUpdate(booking.driverId, { status: 'Active' });
    }
    await Booking.findByIdAndDelete(req.params.id);
    await DutySlip.deleteOne({ bookingId: req.params.id });
    await logActivity(req.user?.id, 'Delete', 'Booking', `Deleted booking ID: ${req.params.id}`);
    res.json({ message: 'Booking and associated duty slip deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- DUTY SLIPS ---

exports.getDutySlips = async (req, res) => {
  try { res.json(await DutySlip.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};
exports.updateDutySlip = async (req, res) => {
  try {
    const dutySlip = await DutySlip.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // If closing KM is provided, we can consider the duty slip trip completed.
    if (req.body.closingKm && req.body.closingTime) {
      // Find the booking and update status
      const booking = await Booking.findById(dutySlip.bookingId);
      if (booking) {
        await Booking.findByIdAndUpdate(booking._id, { status: 'Completed' });
        // Set driver status back to Active
        if (booking.driverId) {
          await Driver.findByIdAndUpdate(booking.driverId, { status: 'Active' });
        }
      }
    }

    res.json(dutySlip);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- BILLING / INVOICES ---

exports.getInvoices = async (req, res) => {
  try { res.json(await Invoice.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createInvoice = async (req, res) => {
  try {
    const { dutySlipId, taxableAmount, gstRate, isOutState } = req.body;

    const dutySlip = await DutySlip.findById(dutySlipId);
    if (!dutySlip) return res.status(404).json({ message: 'Duty Slip not found' });

    // Calculate taxes
    const gstRateVal = parseFloat(gstRate) || 18;
    const taxValue = (taxableAmount * gstRateVal) / 100;
    let cgst = 0, sgst = 0, igst = 0;

    if (isOutState) {
      igst = taxValue;
    } else {
      cgst = taxValue / 2;
      sgst = taxValue / 2;
    }
    const total = parseFloat(taxableAmount) + taxValue;

    // Generate Invoice Number (e.g. INV-YYYYMMDD-XXXX)
    const rand = Math.floor(1000 + Math.random() * 9000);
    const invoiceNo = `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${rand}`;

    const invoice = await Invoice.create({
      invoiceNo,
      dutySlipId,
      taxableAmount,
      gstRate: gstRateVal,
      cgst,
      sgst,
      igst,
      total,
      status: 'Unpaid'
    });

    // Mark duty slip as Invoiced
    await DutySlip.findByIdAndUpdate(dutySlipId, { status: 'Invoiced' });

    // Automatically generate Owner Settlement
    // Let's find booking -> vehicle -> owner to get ownerId
    const booking = await Booking.findById(dutySlip.bookingId);
    if (booking) {
      const vehicle = await Vehicle.findById(booking.vehicleId);
      if (vehicle) {
        // Commission rate is 10%, owner gets 90%
        const payableAmount = taxableAmount * 0.90;
        await Settlement.create({
          ownerId: vehicle.ownerId,
          invoiceId: invoice._id,
          payableAmount,
          paidAmount: 0,
          status: 'Pending'
        });
      }
    }

    await logActivity(req.user?.id, 'Create', 'Invoice', `Created invoice ${invoiceNo} for amount ${total}`);
    res.status(201).json(invoice);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- PAYMENTS ---

exports.getPayments = async (req, res) => {
  try { res.json(await Payment.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, paymentMode, paymentDate } = req.body;
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    const payment = await Payment.create({
      invoiceId,
      amount: parseFloat(amount),
      paymentMode,
      paymentDate
    });

    // Calculate total payments for this invoice
    const allPayments = await Payment.find({ invoiceId });
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);

    let status = 'Unpaid';
    if (totalPaid >= invoice.total) {
      status = 'Paid';
    } else if (totalPaid > 0) {
      status = 'Partially Paid';
    }

    await Invoice.findByIdAndUpdate(invoiceId, { status });
    await logActivity(req.user?.id, 'Create', 'Payment', `Received payment of ${amount} for invoice ${invoice.invoiceNo}`);

    res.status(201).json(payment);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- SETTLEMENTS ---

exports.getSettlements = async (req, res) => {
  try { res.json(await Settlement.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateSettlement = async (req, res) => {
  try {
    const { paidAmount, settlementDate } = req.body;
    const settlement = await Settlement.findById(req.params.id);
    if (!settlement) return res.status(404).json({ message: 'Settlement not found' });

    const totalPaid = (settlement.paidAmount || 0) + parseFloat(paidAmount);
    const status = totalPaid >= settlement.payableAmount ? 'Settled' : 'Pending';

    const updated = await Settlement.findByIdAndUpdate(req.params.id, {
      paidAmount: totalPaid,
      settlementDate: settlementDate || new Date().toISOString().slice(0,10),
      status
    }, { new: true });

    await logActivity(req.user?.id, 'Update', 'Settlement', `Disbursed owner settlement amount ${paidAmount} to owner ID: ${settlement.ownerId}`);
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- EXPENSES ---

exports.getExpenses = async (req, res) => {
  try { res.json(await Expense.find()); } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.createExpense = async (req, res) => {
  try {
    const expense = await Expense.create(req.body);
    await logActivity(req.user?.id, 'Create', 'Expense', `Logged expense of ${expense.amount} under type ${expense.expenseType}`);
    res.status(201).json(expense);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.deleteExpense = async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

// --- DASHBOARD AND LOGS ---

exports.getDashboardStats = async (req, res) => {
  try {
    const invoices = await Invoice.find();
    const bookings = await Booking.find();
    const vehicles = await Vehicle.find();
    const expenses = await Expense.find();

    const revenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
    const pendingInvoices = invoices.filter(inv => inv.status !== 'Paid').length;
    const activeBookings = bookings.filter(b => b.status === 'Assigned' || b.status === 'Pending').length;
    const totalVehicles = vehicles.length;
    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Dynamic metrics
    res.json({
      revenue,
      pendingInvoices,
      activeBookings,
      totalVehicles,
      totalExpenses,
      profit: revenue - totalExpenses
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find();
    // Sort logs descending (latest first)
    logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(logs.slice(0, 100)); // limit to last 100 logs
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
