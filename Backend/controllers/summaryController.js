import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import Transaction from '../models/Transaction.js';
import Reminder from '../models/Reminder.js';

// @desc    Get aggregated financial & property dashboard summary directly from MongoDB collections
// @route   GET /api/summary
export const getSummary = async (req, res, next) => {
  try {
    const [properties, rooms, tenants, transactions, reminders] = await Promise.all([
      Property.find(),
      Room.find(),
      Tenant.find(),
      Transaction.find(),
      Reminder.find(),
    ]);

    // Calculate Property metrics
    const totalProperties = properties.length;
    let totalRooms = rooms.length;
    let occupiedRooms = rooms.filter((r) => r.status === 'Occupied').length;
    let vacantRooms = rooms.filter((r) => r.status === 'Vacant' || r.status === 'Available').length;

    // If rooms collection has 0 separate room records, calculate from property sums
    if (totalRooms === 0 && properties.length > 0) {
      totalRooms = properties.reduce((acc, p) => acc + (Number(p.totalRooms) || 0), 0);
      occupiedRooms = properties.reduce((acc, p) => acc + (Number(p.occupiedRooms) || 0), 0);
      vacantRooms = properties.reduce((acc, p) => acc + (Number(p.vacantRooms) || 0), 0);
    }

    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const monthlyRentTotal =
      tenants.length > 0
        ? tenants.reduce((acc, t) => acc + (Number(t.monthlyRent) || 0), 0)
        : properties.reduce((acc, p) => acc + (Number(p.monthlyRent) || 0), 0);

    // Calculate Pending Rent from unpaid Reminders
    const pendingRentTotal = reminders
      .filter((r) => r.status !== 'Paid')
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);

    // Calculate Real Income & Expenses from Transactions collection
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        monthlyIncome += amt;
      } else if (tx.type === 'expense') {
        monthlyExpenses += amt;
      }
    });

    const monthlySavings = monthlyIncome - monthlyExpenses;
    const availableBalance = monthlySavings;
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const summary = {
      availableBalance,
      balanceChange: monthlySavings,
      balanceMonth: currentMonth,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      occupancyRate,
      totalProperties,
      totalRooms,
      occupiedRooms,
      vacantRooms,
      monthlyRentTotal,
      pendingRentTotal,
    };

    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};
