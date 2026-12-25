import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import Transaction from '../models/Transaction.js';
import Reminder from '../models/Reminder.js';
import User from '../models/User.js';

const formatINR = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

// @desc    Process AI Assistant chat query against live MongoDB collections
// @route   POST /api/ai/chat
export const chatWithAI = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Message query is required' });
    }

    const query = String(message).trim();
    const lower = query.toLowerCase();

    const [properties, rooms, tenants, transactions, reminders, owner] = await Promise.all([
      Property.find(),
      Room.find().sort({ id: 1 }),
      Tenant.find().sort({ name: 1 }),
      Transaction.find().sort({ createdAt: -1, id: -1 }),
      Reminder.find().sort({ createdAt: -1 }),
      User.findOne(),
    ]);

    const upiId = owner?.upiId?.trim() || 'koshfin@okhdfcbank';

    // Core aggregations
    const unpaidReminders = reminders.filter((r) => r.status !== 'Paid');
    const pendingTenants = tenants.filter((t) => t.status !== 'Paid');
    const pendingReminderTotal = unpaidReminders.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const pendingTenantTotal = pendingTenants.reduce((sum, t) => sum + Number(t.monthlyRent || 0), 0);

    let totalIncome = 0;
    let totalExpense = 0;
    const expenseByCategory = {};
    transactions.forEach((tx) => {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        totalIncome += amt;
      } else if (tx.type === 'expense') {
        totalExpense += amt;
        const cat = tx.category || 'Other';
        expenseByCategory[cat] = (expenseByCategory[cat] || 0) + amt;
      }
    });

    const totalBeds = rooms.reduce((sum, r) => sum + (Number(r.capacity) || 2), 0);
    const occupiedBeds = rooms.reduce((sum, r) => sum + (r.occupants?.length || 0), 0);
    const freeRooms = rooms.filter((r) => {
      const cap = Number(r.capacity) || 2;
      const occ = r.occupants?.length || 0;
      return occ < cap || r.status === 'Vacant' || r.status === 'Available';
    });
    const fullRooms = rooms.filter((r) => {
      const cap = Number(r.capacity) || 2;
      const occ = r.occupants?.length || 0;
      return occ >= cap;
    });

    // Helper: check if the user mentioned a specific tenant
    const matchedTenant = tenants.find(
      (t) => t.name && lower.includes(t.name.trim().toLowerCase())
    );

    let reply = '';

    // 1. Specific tenant mentioned
    if (matchedTenant && !lower.includes('draft') && !lower.includes('reminder message')) {
      const tReminders = reminders.filter(
        (r) =>
          (r.tenantId !== undefined && r.tenantId === matchedTenant.id) ||
          (r.tenantName || '').trim().toLowerCase() === matchedTenant.name.trim().toLowerCase()
      );
      const tPending = tReminders.filter((r) => r.status !== 'Paid');
      const tTxs = transactions.filter((tx) =>
        (tx.title || '').toLowerCase().includes(matchedTenant.name.trim().toLowerCase())
      );

      reply =
        `👤 Tenant Details: ${matchedTenant.name}\n` +
        `• Property & Room: ${matchedTenant.property || 'N/A'} · Room ${matchedTenant.room || 'N/A'}\n` +
        `• Phone: ${matchedTenant.phone || 'Not set'}\n` +
        `• Monthly Rent: ${formatINR(matchedTenant.monthlyRent)} (Status: ${matchedTenant.status || 'Pending'})\n` +
        `• Security Deposit: ${formatINR(matchedTenant.deposit)} (${matchedTenant.depositStatus || 'Paid'})\n` +
        `• Move-in Date: ${matchedTenant.moveInDate || 'N/A'}\n\n` +
        (tPending.length > 0
          ? `⏳ Pending Reminders (${tPending.length}):\n` +
            tPending
              .map(
                (r) =>
                  `• ${formatINR(r.amount)} — Due: ${r.dueDate || 'Soon'} (${r.status})`
              )
              .join('\n') +
            '\n\n'
          : '✅ No unpaid reminders found for this tenant.\n\n') +
        (tTxs.length > 0
          ? `💳 Recent Payments (${tTxs.slice(0, 5).length}):\n` +
            tTxs
              .slice(0, 5)
              .map((tx) => `• ${tx.date || 'Today'}: ${formatINR(tx.amount)} via ${tx.method || 'UPI'}`)
              .join('\n')
          : 'No payment transactions logged for this tenant yet.');
    }
    // 2. Pending payments / unpaid / overdue / dues
    else if (
      lower.includes('pending') ||
      lower.includes('due') ||
      lower.includes('unpaid') ||
      lower.includes('overdue') ||
      lower.includes('owe') ||
      lower.includes('not paid') ||
      lower.includes('remaining') ||
      lower.includes('balance due')
    ) {
      if (unpaidReminders.length === 0 && pendingTenants.length === 0) {
        reply =
          `✅ All Caught Up!\n` +
          `There are currently no pending or overdue rent payments in your database.\n` +
          `• Total Income Collected: ${formatINR(totalIncome)}\n` +
          `• Total Active Tenants: ${tenants.length}`;
      } else {
        const lines = [];
        if (unpaidReminders.length > 0) {
          lines.push(
            `⏳ Pending / Overdue Reminders (${unpaidReminders.length} — Total ${formatINR(pendingReminderTotal)}):`
          );
          unpaidReminders.forEach((r, idx) => {
            lines.push(
              `${idx + 1}. ${r.tenantName} — ${formatINR(r.amount)} | ${r.property || 'PG'} Room ${r.room || '-'} | Status: ${r.status} | Due: ${r.dueDate || 'Soon'} | Phone: ${r.phone || 'Not set'}`
            );
          });
        }

        // Also include tenants marked Pending/Overdue who don't already appear in unpaidReminders
        const reminderNames = new Set(
          unpaidReminders.map((r) => (r.tenantName || '').trim().toLowerCase())
        );
        const extraPendingTenants = pendingTenants.filter(
          (t) => !reminderNames.has((t.name || '').trim().toLowerCase())
        );
        if (extraPendingTenants.length > 0) {
          if (lines.length > 0) lines.push('');
          const extraSum = extraPendingTenants.reduce((s, t) => s + Number(t.monthlyRent || 0), 0);
          lines.push(
            `👤 Tenants Marked Pending/Overdue Without Reminder (${extraPendingTenants.length} — Total ${formatINR(extraSum)}):`
          );
          extraPendingTenants.forEach((t, idx) => {
            lines.push(
              `${idx + 1}. ${t.name} — ${formatINR(t.monthlyRent)} | ${t.property || 'PG'} Room ${t.room || '-'} | Status: ${t.status} | Phone: ${t.phone || 'Not set'}`
            );
          });
        }

        const combinedTotal =
          unpaidReminders.length > 0
            ? pendingReminderTotal +
              extraPendingTenants.reduce((s, t) => s + Number(t.monthlyRent || 0), 0)
            : pendingTenantTotal;

        lines.push('');
        lines.push(`💰 Combined Pending Amount: ${formatINR(combinedTotal)}`);
        lines.push(`💡 Tip: Open "Rent Reminders" to send WhatsApp reminders or mark payments as paid.`);
        reply = lines.join('\n');
      }
    }
    // 3. Draft WhatsApp reminder / message
    else if (lower.includes('reminder') || lower.includes('draft') || lower.includes('whatsapp') || lower.includes('message')) {
      const target = matchedTenant || unpaidReminders[0] || pendingTenants[0];
      const name = target?.tenantName || target?.name || '[Tenant Name]';
      const amt = target?.amount || target?.monthlyRent || '[Amount]';
      const prop = target?.property || 'your PG';
      const room = target?.room || '-';
      const formattedAmt = typeof amt === 'number' ? formatINR(amt) : `₹${amt}`;

      reply =
        `📱 Drafted WhatsApp Rent Reminder:\n\n` +
        `"Hi ${name}, gentle reminder from KoshFin that your rent of ${formattedAmt} for ${prop}, Room ${room} is due. You can pay via UPI to '${upiId}'. Please share the payment screenshot once done. Thank you!"` +
        (target?.phone ? `\n\n📞 Recipient Phone: ${target.phone}` : '');
    }
    // 4. Cash flow / income / profit / savings / balance / revenue
    else if (
      lower.includes('cash flow') ||
      lower.includes('income') ||
      lower.includes('profit') ||
      lower.includes('saving') ||
      lower.includes('balance') ||
      lower.includes('revenue') ||
      lower.includes('financial') ||
      lower.includes('summary')
    ) {
      const net = totalIncome - totalExpense;
      const collectionBase = totalIncome + pendingReminderTotal;
      const collectionRate =
        collectionBase > 0 ? Math.round((totalIncome / collectionBase) * 100) : 0;

      reply =
        `📊 Live Cash Flow Breakdown:\n` +
        `• Total Income: ${formatINR(totalIncome)}\n` +
        `• Total Expenses: ${formatINR(totalExpense)}\n` +
        `• Net Balance / Savings: ${formatINR(net)}\n` +
        `• Pending Rent (Reminders): ${formatINR(pendingReminderTotal)} (${unpaidReminders.length} unpaid)\n` +
        `• Collection Rate: ${collectionRate}%\n\n` +
        (net < 0
          ? `⚠️ Your expenses currently exceed income by ${formatINR(Math.abs(net))}. Collecting pending rent will help stabilize cash flow.`
          : `💡 Collecting the remaining ${formatINR(pendingReminderTotal)} in pending rent will bring total inflow to ${formatINR(totalIncome + pendingReminderTotal)}.`);
    }
    // 5. Expenses / bills / utility / save / spending
    else if (
      lower.includes('expense') ||
      lower.includes('utility') ||
      lower.includes('bill') ||
      lower.includes('save') ||
      lower.includes('spend') ||
      lower.includes('cost')
    ) {
      const catEntries = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
      const expenseLines =
        catEntries.length > 0
          ? catEntries.map(([cat, amt]) => `• ${cat}: ${formatINR(amt)}`).join('\n')
          : '• No expenses recorded yet.';

      reply =
        `🧾 Expense Breakdown (Total: ${formatINR(totalExpense)}):\n${expenseLines}\n\n` +
        `⚡ 3 Ways to Reduce Costs:\n` +
        `1. Sub-metering: Add digital sub-meters for AC rooms to charge exact electricity usage.\n` +
        `2. LED & Motion Sensors: Reduce common corridor & dining hall power bills.\n` +
        `3. Automated Reminders: Enable scheduled WhatsApp reminders to avoid delayed collections.`;
    }
    // 6. Transactions / payment history / paid
    else if (
      lower.includes('transaction') ||
      lower.includes('history') ||
      lower.includes('paid') ||
      lower.includes('collected') ||
      lower.includes('payment')
    ) {
      const recent = transactions.slice(0, 8);
      if (recent.length === 0) {
        reply = `💳 No transactions are recorded in MongoDB yet.`;
      } else {
        reply =
          `💳 Recent Transactions (showing ${recent.length} of ${transactions.length}):\n` +
          recent
            .map(
              (tx, idx) =>
                `${idx + 1}. ${tx.type === 'income' ? '+' : '-'}${formatINR(tx.amount)} — ${tx.title} | ${tx.method || 'UPI'} | ${tx.date || 'Today'}`
            )
            .join('\n') +
          `\n\n• Total Income: ${formatINR(totalIncome)}\n• Total Expenses: ${formatINR(totalExpense)}`;
      }
    }
    // 7. Tenants list / count
    else if (lower.includes('tenant') || lower.includes('occupant') || lower.includes('resident')) {
      if (tenants.length === 0) {
        reply = `👥 You currently have no tenants registered in the database.`;
      } else {
        reply =
          `👥 Registered Tenants (${tenants.length} total — ${pendingTenants.length} pending, ${tenants.length - pendingTenants.length} paid):\n` +
          tenants
            .slice(0, 12)
            .map(
              (t, idx) =>
                `${idx + 1}. ${t.name} — ${t.property || 'PG'} Room ${t.room || '-'} | ${formatINR(t.monthlyRent)} | ${t.status || 'Pending'} | ${t.phone || 'No phone'}`
            )
            .join('\n') +
          (tenants.length > 12 ? `\n...and ${tenants.length - 12} more.` : '');
      }
    }
    // 8. Vacancy / rooms / beds / occupancy / property
    else if (
      lower.includes('vacancy') ||
      lower.includes('vacant') ||
      lower.includes('available') ||
      lower.includes('room') ||
      lower.includes('bed') ||
      lower.includes('occup') ||
      lower.includes('property') ||
      lower.includes('properties') ||
      lower.includes('pg')
    ) {
      const occRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
      const propLines = properties.map((p) => {
        const pRooms = rooms.filter(
          (r) =>
            Number(r.propertyId) === Number(p.id) ||
            (r.propertyName || '').trim().toLowerCase() === (p.name || '').trim().toLowerCase()
        );
        const pVacant = pRooms.filter((r) => (r.occupants?.length || 0) < (Number(r.capacity) || 2));
        return `• ${p.name} (${p.type || 'PG'}): ${pRooms.length} rooms, ${pVacant.length} with free beds`;
      });

      const availableRoomList = freeRooms
        .slice(0, 10)
        .map((r) => {
          const cap = Number(r.capacity) || 2;
          const occ = r.occupants?.length || 0;
          return `• Room ${r.id} (${r.propertyName || 'PG'}) — ${Math.max(0, cap - occ)} of ${cap} bed(s) free · ${formatINR(r.rent)}/bed`;
        });

      reply =
        `🏠 Occupancy & Vacancy Breakdown:\n` +
        `• Properties: ${properties.length}\n` +
        `• Rooms: ${rooms.length} total (${fullRooms.length} full, ${freeRooms.length} with free beds)\n` +
        `• Beds: ${occupiedBeds} / ${totalBeds} occupied (${occRate}%)\n\n` +
        (propLines.length > 0 ? `By Property:\n${propLines.join('\n')}\n\n` : '') +
        (availableRoomList.length > 0
          ? `Available Rooms:\n${availableRoomList.join('\n')}`
          : 'All configured rooms are currently full.');
    }
    // 9. Helpful fallback listing exact supported queries
    else {
      reply =
        `I currently answer questions directly from your live MongoDB data (no external LLM is connected).\n\n` +
        `Here's a quick snapshot:\n` +
        `• Properties: ${properties.length} | Rooms: ${rooms.length} | Tenants: ${tenants.length}\n` +
        `• Collected Income: ${formatINR(totalIncome)} | Pending Rent: ${formatINR(pendingReminderTotal)}\n\n` +
        `Try asking things like:\n` +
        `• "pending payment details"\n` +
        `• "show all tenants" or a tenant's name\n` +
        `• "which property has vacancy?"\n` +
        `• "analyze my current cash flow"\n` +
        `• "recent transactions" or "expense breakdown"\n` +
        `• "draft a rent reminder message"`;
    }

    res.json({
      success: true,
      reply,
    });
  } catch (error) {
    next(error);
  }
};
