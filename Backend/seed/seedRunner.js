import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';

import User from '../models/User.js';
import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import Transaction from '../models/Transaction.js';
import Reminder from '../models/Reminder.js';
import MessMenu from '../models/MessMenu.js';
import Notification from '../models/Notification.js';

import {
  initialUser,
  initialProperties,
  initialRooms,
  initialTenants,
  initialTransactions,
  initialReminders,
  initialMessMenu,
  initialNotifications,
} from './seedData.js';

dotenv.config();

import { cleanMockData } from './cleanMockData.js';

export const seedDatabase = async () => {
  console.log('ℹ Database is in live production mode (mock seeding disabled).');
  await cleanMockData();
};

if (process.argv[1]?.endsWith('seedRunner.js')) {
  (async () => {
    try {
      await cleanMockData();
      process.exit(0);
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  })();
}

