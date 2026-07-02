require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { connectDB, getIsMockDB } = require('../config/db');
const {
  User, Company, Employee, VehicleOwner, Vehicle,
  Driver, Booking, DutySlip, Invoice, Payment,
  Settlement, Expense, AuditLog
} = require('../models');

// Helper to generate a random 24-character hex ID (similar to ObjectId)
const generateId = () => {
  return [...Array(24)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
};

async function clearData() {
  const isMock = getIsMockDB();
  if (isMock) {
    console.log('🧹 Clearing Local JSON database files...');
    const dataDir = path.join(__dirname, '..', 'data');
    const modelsList = [
      'users', 'companys', 'employees', 'vehicleowners', 'vehicles',
      'drivers', 'bookings', 'dutyslips', 'invoices', 'payments',
      'settlements', 'expenses', 'auditlogs'
    ];
    for (const modelName of modelsList) {
      const filePath = path.join(dataDir, `${modelName}.json`);
      fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    }
  } else {
    console.log('🧹 Clearing MongoDB collections...');
    await User.deleteMany({});
    await Company.deleteMany({});
    await Employee.deleteMany({});
    await VehicleOwner.deleteMany({});
    await Vehicle.deleteMany({});
    await Driver.deleteMany({});
    await Booking.deleteMany({});
    await DutySlip.deleteMany({});
    await Invoice.deleteMany({});
    await Payment.deleteMany({});
    await Settlement.deleteMany({});
    await Expense.deleteMany({});
    await AuditLog.deleteMany({});
  }
}

async function runSeed() {
  try {
    console.log('🔌 Connecting to database...');
    await connectDB();
    
    // Clear old data
    await clearData();
    
    console.log('🌱 Starting Database Seeding...');

    // 1. Seed Users
    console.log('👤 Seeding Users...');
    const adminPasswordHash = await bcrypt.hash('adminpassword', 10);
    const operatorPasswordHash = await bcrypt.hash('operatorpassword', 10);

    const seededUsers = [
      await User.create({
        username: 'admin',
        password: adminPasswordHash,
        role: 'Admin'
      }),
      await User.create({
        username: 'operator',
        password: operatorPasswordHash,
        role: 'Operator'
      })
    ];

    const adminUser = seededUsers[0];
    const systemUserId = adminUser._id;

    // 2. Seed Companies
    console.log('🏢 Seeding Companies...');
    const companyA = await Company.create({
      name: 'Acme Corporate Solutions',
      gstNo: '27AAAAA1111A1Z1',
      address: 'Building 4B, Cybercity Phase II, Mumbai, MH - 400001',
      contactPerson: 'Siddharth Roy',
      mobile: '9876543210',
      email: 'logistics@acme.com',
      status: 'Active'
    });

    const companyB = await Company.create({
      name: 'Global Tech Industries',
      gstNo: '27BBBBB2222B2Z2',
      address: 'Tower C, DLF Cyber City, Sector 25, Gurgaon, HR - 122002',
      contactPerson: 'Anjali Sharma',
      mobile: '9812345678',
      email: 'travels@globaltech.com',
      status: 'Active'
    });

    const companyC = await Company.create({
      name: 'Innovate Innovations Ltd',
      gstNo: '29CCCCC3333C3Z3',
      address: '12th Cross, Indiranagar, Bangalore, KA - 560038',
      contactPerson: 'Karthik Rao',
      mobile: '9600012345',
      email: 'admin@innovate.co.in',
      status: 'Active'
    });

    // 3. Seed Employees
    console.log('👥 Seeding Employees...');
    const empA1 = await Employee.create({
      companyId: companyA._id,
      name: 'Priya Patel',
      mobile: '9876500001',
      designation: 'Director of HR',
      status: 'Active'
    });

    const empA2 = await Employee.create({
      companyId: companyA._id,
      name: 'Rohan Das',
      mobile: '9876500002',
      designation: 'VP Engineering',
      status: 'Active'
    });

    const empB1 = await Employee.create({
      companyId: companyB._id,
      name: 'Sneha Reddy',
      mobile: '9812300001',
      designation: 'Accounts Manager',
      status: 'Active'
    });

    const empB2 = await Employee.create({
      companyId: companyB._id,
      name: 'Vikram Grover',
      mobile: '9812300002',
      designation: 'QA Lead',
      status: 'Active'
    });

    const empC1 = await Employee.create({
      companyId: companyC._id,
      name: 'Abhishek Nair',
      mobile: '9600000001',
      designation: 'CEO Office',
      status: 'Active'
    });

    // 4. Seed Vehicle Owners
    console.log('🤝 Seeding Vehicle Owners...');
    const owner1 = await VehicleOwner.create({
      name: 'Rajesh Travels & Logistics',
      mobile: '9900112233',
      address: 'Shop No. 12, Guru Kripa Society, Andheri East, Mumbai',
      bankDetails: {
        accNo: '50100456123789',
        bankName: 'HDFC Bank Ltd',
        ifsc: 'HDFC0000104'
      }
    });

    const owner2 = await VehicleOwner.create({
      name: 'Speedy Fleet Operator',
      mobile: '9988776655',
      address: 'G-45, Huda Market, Sector 15, Gurgaon',
      bankDetails: {
        accNo: '002301045678',
        bankName: 'ICICI Bank Ltd',
        ifsc: 'ICIC0000023'
      }
    });

    // 5. Seed Vehicles
    console.log('🚗 Seeding Vehicles...');
    const vehicle1 = await Vehicle.create({
      ownerId: owner1._id,
      vehicleNo: 'MH-12-PQ-1234',
      model: 'Maruti Swift Dzire',
      type: 'Sedan',
      status: 'Active'
    });

    const vehicle2 = await Vehicle.create({
      ownerId: owner1._id,
      vehicleNo: 'MH-02-RS-5678',
      model: 'Toyota Innova Crysta',
      type: 'SUV',
      status: 'Active'
    });

    const vehicle3 = await Vehicle.create({
      ownerId: owner2._id,
      vehicleNo: 'HR-26-AB-7890',
      model: 'Honda City',
      type: 'Sedan',
      status: 'Active'
    });

    const vehicle4 = await Vehicle.create({
      ownerId: owner2._id,
      vehicleNo: 'KA-03-XY-9999',
      model: 'Mercedes-Benz E-Class',
      type: 'Luxury',
      status: 'Active'
    });

    // 6. Seed Drivers
    console.log('👨‍✈️ Seeding Drivers...');
    const driver1 = await Driver.create({
      name: 'Ramesh Kumar',
      mobile: '9111222333',
      licenseNo: 'DL-1420150045678',
      status: 'Active'
    });

    const driver2 = await Driver.create({
      name: 'Suresh Singh',
      mobile: '9222333444',
      licenseNo: 'HR-2620180098765',
      status: 'Active'
    });

    const driver3 = await Driver.create({
      name: 'Mahesh Yadav',
      mobile: '9333444555',
      licenseNo: 'MH-0220190012345',
      status: 'OnDuty'
    });

    const driver4 = await Driver.create({
      name: 'Harish Patil',
      mobile: '9444555666',
      licenseNo: 'KA-0320210088990',
      status: 'Active'
    });

    // 7. Seed Bookings (Active, Completed, Pending)
    console.log('📅 Seeding Bookings...');
    
    // Booking 1 - Completed
    const booking1 = await Booking.create({
      companyId: companyA._id,
      employeeId: empA1._id,
      vehicleId: vehicle1._id,
      driverId: driver1._id,
      bookingDate: '2026-06-20',
      status: 'Completed'
    });

    // Booking 2 - Completed
    const booking2 = await Booking.create({
      companyId: companyB._id,
      employeeId: empB1._id,
      vehicleId: vehicle3._id,
      driverId: driver2._id,
      bookingDate: '2026-06-21',
      status: 'Completed'
    });

    // Booking 3 - Assigned (On-Duty Trip currently running)
    const booking3 = await Booking.create({
      companyId: companyC._id,
      employeeId: empC1._id,
      vehicleId: vehicle2._id,
      driverId: driver3._id,
      bookingDate: '2026-06-23',
      status: 'Assigned'
    });

    // Booking 4 - Pending (Scheduled for tomorrow)
    const booking4 = await Booking.create({
      companyId: companyA._id,
      employeeId: empA2._id,
      vehicleId: vehicle1._id,
      driverId: driver4._id,
      bookingDate: '2026-06-24',
      status: 'Pending'
    });

    // 8. Seed Duty Slips
    console.log('📝 Seeding Duty Slips...');
    
    // Duty Slip for Booking 1 (Completed & Invoiced)
    const dutySlip1 = await DutySlip.create({
      bookingId: booking1._id,
      openingKm: 24500,
      closingKm: 24680,
      openingTime: '08:00 AM',
      closingTime: '06:30 PM',
      tolls: 150,
      parking: 60,
      driverAllowance: 250,
      remarks: 'Corporate pick and drop. Smooth ride.',
      status: 'Invoiced'
    });

    // Duty Slip for Booking 2 (Completed but still in Draft Billing state)
    const dutySlip2 = await DutySlip.create({
      bookingId: booking2._id,
      openingKm: 12050,
      closingKm: 12280,
      openingTime: '09:00 AM',
      closingTime: '08:00 PM',
      tolls: 240,
      parking: 100,
      driverAllowance: 300,
      remarks: 'Outstation client visit.',
      status: 'Draft'
    });

    // Duty Slip for Booking 3 (Currently Assigned & Active - opening details only)
    const dutySlip3 = await DutySlip.create({
      bookingId: booking3._id,
      openingKm: 42100,
      closingKm: null,
      openingTime: '07:30 AM',
      closingTime: null,
      tolls: 0,
      parking: 0,
      driverAllowance: 0,
      remarks: 'Active airport transit.',
      status: 'Draft'
    });

    // 9. Seed Invoices
    console.log('🧾 Seeding Invoices...');
    
    // Invoice 1 - Linked to Duty Slip 1 (Paid)
    // Taxable Amount = 180 km * 15 Rs/km = 2700 + Tolls (150) + Parking (60) + Driver (250) = 3160
    const taxable1 = 3160;
    const gstRate1 = 18;
    const taxValue1 = (taxable1 * gstRate1) / 100;
    const cgst1 = taxValue1 / 2;
    const sgst1 = taxValue1 / 2;
    const total1 = taxable1 + taxValue1;

    // Generate Invoice Numbers
    const invoiceNo1 = 'INV-20260620-1092';
    const invoice1 = await Invoice.create({
      invoiceNo: invoiceNo1,
      dutySlipId: dutySlip1._id,
      taxableAmount: taxable1,
      gstRate: gstRate1,
      cgst: cgst1,
      sgst: sgst1,
      igst: 0,
      total: total1,
      status: 'Paid'
    });

    // We also need another Completed Booking & Duty Slip that has an UNPAID/PARTIALLY PAID Invoice
    const booking5 = await Booking.create({
      companyId: companyB._id,
      employeeId: empB2._id,
      vehicleId: vehicle4._id,
      driverId: driver2._id,
      bookingDate: '2026-06-18',
      status: 'Completed'
    });

    const dutySlip5 = await DutySlip.create({
      bookingId: booking5._id,
      openingKm: 51200,
      closingKm: 51450,
      openingTime: '06:00 AM',
      closingTime: '11:00 PM',
      tolls: 400,
      parking: 150,
      driverAllowance: 500,
      remarks: 'Luxury client local tour.',
      status: 'Invoiced'
    });

    // Taxable Amount: 250 km * 40 Rs/km (Luxury) = 10000 + Tolls(400) + Parking(150) + Driver(500) = 11050
    const taxable5 = 11050;
    const gstRate5 = 18;
    const taxValue5 = (taxable5 * gstRate5) / 100;
    const cgst5 = taxValue5 / 2;
    const sgst5 = taxValue5 / 2;
    const total5 = taxable5 + taxValue5;

    const invoiceNo5 = 'INV-20260618-4082';
    const invoice5 = await Invoice.create({
      invoiceNo: invoiceNo5,
      dutySlipId: dutySlip5._id,
      taxableAmount: taxable5,
      gstRate: gstRate5,
      cgst: cgst5,
      sgst: sgst5,
      igst: 0,
      total: total5,
      status: 'Unpaid'
    });

    // 10. Seed Payments
    console.log('💰 Seeding Payments...');
    // Fully paid invoice 1
    await Payment.create({
      invoiceId: invoice1._id,
      amount: total1,
      paymentMode: 'Bank Transfer',
      paymentDate: '2026-06-21'
    });

    // Partially paid invoice 5
    await Payment.create({
      invoiceId: invoice5._id,
      amount: 5000,
      paymentMode: 'GPay',
      paymentDate: '2026-06-22'
    });
    
    // Update invoice 5 status to Partially Paid
    await Invoice.findByIdAndUpdate(invoice5._id, { status: 'Partially Paid' });

    // 11. Seed Settlements (Owner Payouts)
    console.log('🪙 Seeding Owner Settlements...');
    
    // Owner of Vehicle 1 is Owner 1. Invoice 1 taxable amount is 3160.
    // Rajesh Travels gets 90% of taxable amount = 2844
    await Settlement.create({
      ownerId: owner1._id,
      invoiceId: invoice1._id,
      payableAmount: 2844,
      paidAmount: 2844,
      settlementDate: '2026-06-22',
      status: 'Settled'
    });

    // Owner of Vehicle 4 is Owner 2. Invoice 5 taxable amount is 11050.
    // Speedy Fleet Operator gets 90% of taxable amount = 9945. Still pending payout.
    await Settlement.create({
      ownerId: owner2._id,
      invoiceId: invoice5._id,
      payableAmount: 9945,
      paidAmount: 0,
      settlementDate: null,
      status: 'Pending'
    });

    // 12. Seed Expenses
    console.log('🔧 Seeding Fleet Expenses...');
    await Expense.create({
      vehicleId: vehicle1._id,
      expenseType: 'Fuel',
      amount: 1500,
      expenseDate: '2026-06-20',
      remarks: 'Diesel refuel - 18 liters'
    });

    await Expense.create({
      vehicleId: vehicle2._id,
      expenseType: 'Maintenance',
      amount: 4500,
      expenseDate: '2026-06-18',
      remarks: 'Periodic servicing and oil filters replacement'
    });

    await Expense.create({
      vehicleId: vehicle3._id,
      expenseType: 'Toll',
      amount: 350,
      expenseDate: '2026-06-22',
      remarks: 'Noida expressway toll tag recharge'
    });

    // 13. Seed Audit Logs
    console.log('📋 Seeding Audit Logs...');
    await AuditLog.create({
      userId: systemUserId,
      action: 'Create',
      module: 'System',
      details: 'Mock database seeding operation completed successfully'
    });

    await AuditLog.create({
      userId: systemUserId,
      action: 'Login',
      module: 'Auth',
      details: `User admin logged in from seed initializer`
    });

    console.log('\n🌟 Database seeding completed successfully! 🌟');
    console.log(`🔑 Credentials Created:`);
    console.log(`   👉 Admin:    username: admin  | password: adminpassword`);
    console.log(`   👉 Operator: username: operator  | password: operatorpassword`);
    console.log(`🔌 Mode: ${getIsMockDB() ? 'Local JSON Files persistence' : 'MongoDB'}`);
    
  } catch (err) {
    console.error('❌ Error during seeding:', err);
  } finally {
    // If mongoose was connected, make sure to close the connection to exit process
    if (mongoose.connection && mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('🔌 Disconnected from MongoDB.');
    }
    process.exit(0);
  }
}

runSeed();
