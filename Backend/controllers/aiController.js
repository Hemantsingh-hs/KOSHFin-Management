import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Transaction from '../models/Transaction.js';
import Reminder from '../models/Reminder.js';

// @desc    Process AI Assistant chat query
// @route   POST /api/ai/chat
export const chatWithAI = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message query is required' });
    }

    const properties = await Property.find();
    const rooms = await Room.find();
    const transactions = await Transaction.find();
    const reminders = await Reminder.find();

    const pendingReminders = reminders.filter((r) => r.status !== 'Paid');
    const pendingTotal = pendingReminders.reduce((sum, r) => sum + (r.amount || 0), 0);
    const vacantRoomsCount = rooms.filter((r) => r.status === 'Vacant' || r.status === 'Available').length;

    let totalIncome = 0;
    let totalExpense = 0;
    transactions.forEach((tx) => {
      if (tx.type === 'income') totalIncome += Number(tx.amount || 0);
      else if (tx.type === 'expense') totalExpense += Number(tx.amount || 0);
    });

    const lower = message.toLowerCase();
    let reply = '';

    if (lower.includes('cash flow') || lower.includes('august') || lower.includes('income')) {
      reply = `📊 **Live Portfolio Cash Flow Analysis:**\n• Total Income: ₹${totalIncome.toLocaleString('en-IN')}\n• Operating Expenses: ₹${totalExpense.toLocaleString('en-IN')}\n• Net Monthly Savings: ₹${(totalIncome - totalExpense).toLocaleString('en-IN')}\n\n💡 **Insight:** Your rental collection efficiency is running strong. Collecting the remaining ₹${pendingTotal.toLocaleString('en-IN')} pending rent across ${pendingReminders.length} tenants will immediately optimize your net liquid balance.`;
    } else if (lower.includes('vacancy') || lower.includes('pg') || lower.includes('loss')) {
      const propNames = properties.map((p) => p.name).join(', ') || 'your properties';
      reply = `🏠 **Vacancy & Loss Breakdown:**\n• Currently tracking ${vacantRoomsCount} vacant/available rooms across ${properties.length} properties (${propNames}).\n• Live occupancy records are synced with MongoDB.\n\n🚀 **Action Plan:** List vacant rooms on student and tech park boards to drive inquiries.`;
    } else if (lower.includes('reminder') || lower.includes('draft') || lower.includes('whatsapp')) {
      reply = `📱 **Drafted WhatsApp Rent Reminder:**\n\n"Hi [Tenant Name], greetings from KOSHFin Management! Friendly reminder that your room rent of ₹[Amount] for this month is due. You can transfer securely via UPI to 'koshfin@okhdfcbank'. Please share the receipt once initiated. Thank you!"`;
    } else if (lower.includes('utility') || lower.includes('bills') || lower.includes('save') || lower.includes('expense')) {
      reply = `⚡ **3 High-Impact Savings Opportunities:**\n1. **Smart Sub-metering:** Implement individual digital sub-meters for high-power AC units to eliminate utility cross-subsidies (~₹2,400/month).\n2. **Energy Efficiency:** Motion sensors in common stairwells, corridors, and mess halls (~₹1,200/month).\n3. **Wholesale Procurement:** Direct bulk vendor contracts for mess provisions (~₹1,800/month).`;
    } else {
      reply = `I have analyzed your portfolio of ${properties.length} properties and ${rooms.length} units. With current monthly collections at ₹${totalIncome.toLocaleString('en-IN')}, your financial runway is stable. Would you like me to forecast next month's yield, generate a tax summary, or draft targeted reminders?`;
    }

    res.json({
      success: true,
      reply,
    });
  } catch (error) {
    next(error);
  }
};
