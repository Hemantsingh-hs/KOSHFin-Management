import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';

import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import Transaction from '../models/Transaction.js';
import Reminder from '../models/Reminder.js';
import Notification from '../models/Notification.js';

import User from '../models/User.js';
import MessMenu from '../models/MessMenu.js';

dotenv.config();

export const cleanMockData = async () => {
  try {
    await connectDB();
    console.log('🧹 Purging all mock / seed dummy data from MongoDB...');

    const mockPropertyNames = [
      'Sunrise PG for Girls',
      'Green Valley Apartments',
      'Green Leaf Hostel',
      'Urban Nest Shared',
      'Annapurna Mess & PG',
      'The Studio — Premium PG',
      'Zolo Stays — Tech Hub',
      'Balaji Executive Boys PG',
    ];

    const mockTenantNames = [
      'Rahul Sharma',
      'Aman Verma',
      'Priya Singh',
      'Sneha Iyer',
      'Nikhil Jain',
      'Vikram Malhotra',
      'Priya Patel',
      'Sneha Reddy',
      'Amit Verma',
    ];

    const mockRoomIds = [101, 102, 103, 201, 202, 301, 302, 303, 401, 402];

    const pRes = await Property.deleteMany({ name: { $in: mockPropertyNames } });
    console.log(`  ✔ Deleted ${pRes.deletedCount} mock properties`);

    const tRes = await Tenant.deleteMany({ name: { $in: mockTenantNames } });
    console.log(`  ✔ Deleted ${tRes.deletedCount} mock tenants`);

    const rRes = await Room.deleteMany({ id: { $in: mockRoomIds } });
    console.log(`  ✔ Deleted ${rRes.deletedCount} mock rooms`);

    const remRes = await Reminder.deleteMany({ tenantName: { $in: mockTenantNames } });
    console.log(`  ✔ Deleted ${remRes.deletedCount} mock reminders`);

    const txRes = await Transaction.deleteMany({
      title: {
        $in: [
          'Salary - August',
          'Freelance Project',
          'Swiggy Order',
          'Electricity Bill',
          'Rent - Rahul Sharma',
          'Plumbing Repair',
          'Rent - Aman Verma',
          'High-Speed WiFi Bill',
          'Mess Grocery Stock',
          'Rent - Priya Singh',
          'Water Tanker Delivery',
          'Cleaning Supplies',
        ],
      },
    });
    console.log(`  ✔ Deleted ${txRes.deletedCount} mock transactions`);

    const nRes = await Notification.deleteMany({});
    console.log(`  ✔ Cleared ${nRes.deletedCount} test / mock notifications`);

    // Reset mess attendance to 0
    const messRes = await MessMenu.updateMany({}, {
      todayAttendance: {
        breakfast: 0,
        lunch: 0,
        snacks: 0,
        dinner: 0,
      },
    });
    console.log(`  ✔ Reset mess attendance to 0 across ${messRes.modifiedCount} records`);

    // Reset seeded fake user Arjun Rao to clean Property Owner defaults
    const userRes = await User.updateMany(
      { email: 'arjun@example.com' },
      {
        name: 'Property Owner',
        displayName: 'Owner',
        email: 'owner@koshfin.com',
        phone: '',
        initials: 'PO',
        location: 'Bangalore, India',
      }
    );
    console.log(`  ✔ Cleaned ${userRes.modifiedCount} mock user account(s)`);

    console.log('✨ Mock data purge completed successfully!');
  } catch (err) {
    console.error('❌ Error cleaning mock data:', err.message);
  } finally {
    await mongoose.disconnect();
  }
};

cleanMockData();
