const mongoose = require('mongoose');
const { registerModel } = require('../config/db');

const Schema = mongoose.Schema;

// 1. User Schema
const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'Admin' }
}, { timestamps: true });

// 2. Company Schema
const CompanySchema = new Schema({
  name: { type: String, required: true },
  gstNo: { type: String, required: true },
  address: { type: String, required: true },
  contactPerson: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, required: true },
  status: { type: String, default: 'Active', enum: ['Active', 'Inactive'] }
}, { timestamps: true });

// 3. Employee Schema
const EmployeeSchema = new Schema({
  companyId: { type: String, required: true },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  designation: { type: String, required: true },
  status: { type: String, default: 'Active', enum: ['Active', 'Inactive'] }
}, { timestamps: true });

// 4. Vehicle Owner Schema
const VehicleOwnerSchema = new Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  address: { type: String, required: true },
  bankDetails: {
    accNo: { type: String, default: '' },
    bankName: { type: String, default: '' },
    ifsc: { type: String, default: '' }
  }
}, { timestamps: true });

// 5. Vehicle Schema
const VehicleSchema = new Schema({
  ownerId: { type: String, required: true },
  vehicleNo: { type: String, required: true, unique: true },
  model: { type: String, required: true },
  type: { type: String, required: true }, // Hatchback, Sedan, SUV, Luxury, etc.
  status: { type: String, default: 'Active', enum: ['Active', 'Maintenance', 'Inactive'] }
}, { timestamps: true });

// 6. Driver Schema
const DriverSchema = new Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  licenseNo: { type: String, required: true },
  status: { type: String, default: 'Active', enum: ['Active', 'OnDuty', 'Inactive'] }
}, { timestamps: true });

// 7. Booking Schema
const BookingSchema = new Schema({
  companyId: { type: String, required: true },
  employeeId: { type: String, required: true },
  vehicleId: { type: String, required: true },
  driverId: { type: String, required: true },
  bookingDate: { type: String, required: true }, // ISO string or YYYY-MM-DD
  status: { type: String, default: 'Pending', enum: ['Pending', 'Assigned', 'Completed', 'Cancelled'] }
}, { timestamps: true });

// 8. Duty Slip Schema
const DutySlipSchema = new Schema({
  bookingId: { type: String, required: true },
  openingKm: { type: Number, required: true },
  closingKm: { type: Number, default: null },
  openingTime: { type: String, required: true },
  closingTime: { type: String, default: null },
  tolls: { type: Number, default: 0 },
  parking: { type: Number, default: 0 },
  driverAllowance: { type: Number, default: 0 },
  remarks: { type: String, default: '' },
  status: { type: String, default: 'Draft', enum: ['Draft', 'Invoiced'] }
}, { timestamps: true });

// 9. Invoice Schema
const InvoiceSchema = new Schema({
  invoiceNo: { type: String, required: true, unique: true },
  dutySlipId: { type: String, required: true },
  taxableAmount: { type: Number, required: true },
  gstRate: { type: Number, default: 18 }, // GST rate (18 for 18%)
  cgst: { type: Number, default: 0 },
  sgst: { type: Number, default: 0 },
  igst: { type: Number, default: 0 },
  total: { type: Number, required: true },
  status: { type: String, default: 'Unpaid', enum: ['Unpaid', 'Partially Paid', 'Paid'] }
}, { timestamps: true });

// 10. Payment Schema
const PaymentSchema = new Schema({
  invoiceId: { type: String, required: true },
  amount: { type: Number, required: true },
  paymentMode: { type: String, required: true }, // Cash, Bank Transfer, GPay, Cheque
  paymentDate: { type: String, required: true }
}, { timestamps: true });

// 11. Settlement Schema
const SettlementSchema = new Schema({
  ownerId: { type: String, required: true },
  invoiceId: { type: String, required: true },
  payableAmount: { type: Number, required: true }, // After deducting our commission (e.g. 10%)
  paidAmount: { type: Number, default: 0 },
  settlementDate: { type: String, default: null },
  status: { type: String, default: 'Pending', enum: ['Pending', 'Settled'] }
}, { timestamps: true });

// 12. Expense Schema
const ExpenseSchema = new Schema({
  vehicleId: { type: String, required: true },
  expenseType: { type: String, required: true }, // Fuel, Maintenance, Toll, Challan, Driver, Other
  amount: { type: Number, required: true },
  expenseDate: { type: String, required: true },
  remarks: { type: String, default: '' }
}, { timestamps: true });

// 13. Audit Log Schema
const AuditLogSchema = new Schema({
  userId: { type: String, default: 'System' },
  action: { type: String, required: true }, // Create, Update, Delete, Login
  module: { type: String, required: true }, // Companies, Bookings, etc.
  details: { type: String, required: true }
}, { timestamps: true });

// Register & export model proxies
module.exports = {
  User: registerModel('User', UserSchema),
  Company: registerModel('Company', CompanySchema),
  Employee: registerModel('Employee', EmployeeSchema),
  VehicleOwner: registerModel('VehicleOwner', VehicleOwnerSchema),
  Vehicle: registerModel('Vehicle', VehicleSchema),
  Driver: registerModel('Driver', DriverSchema),
  Booking: registerModel('Booking', BookingSchema),
  DutySlip: registerModel('DutySlip', DutySlipSchema),
  Invoice: registerModel('Invoice', InvoiceSchema),
  Payment: registerModel('Payment', PaymentSchema),
  Settlement: registerModel('Settlement', SettlementSchema),
  Expense: registerModel('Expense', ExpenseSchema),
  AuditLog: registerModel('AuditLog', AuditLogSchema)
};
