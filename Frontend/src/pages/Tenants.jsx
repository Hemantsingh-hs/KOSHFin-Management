import React, { useState } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Phone,
  Mail,
  Building,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar,
  X,
  Sparkles,
  Send,
  Check,
  ExternalLink,
  Users,
  CreditCard,
  Banknote,
  Smartphone,
  Wallet,
  Eye,
  History,
  CalendarClock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Tenants({ setPage = () => {} }) {
  const {
    user,
    tenants,
    setTenants,
    properties,
    reminders,
    transactions,
    scheduleReminder,
    addReminder,
    deleteTenant,
    sendWhatsAppToReminder,
    confirmTenantPayment,
    setIsAddModalOpen,
    setAddModalType,
  } = useApp();

  const activeUpiId = user?.upiId?.trim() || 'koshfin@okhdfcbank';

  const getLocalDateString = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const isScheduleInPast = (dateStr, timeStr) => {
    if (!dateStr) return false;
    const t = timeStr && timeStr.trim() ? timeStr.trim() : '10:00';
    const scheduled = new Date(`${dateStr}T${t.length === 5 ? t + ':00' : t}`);
    return !isNaN(scheduled.getTime()) && scheduled.getTime() < Date.now();
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [propertyFilter, setPropertyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Tenant Reminder Schedule Modal State
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [toastNotice, setToastNotice] = useState(null);
  const [isSavingReminder, setIsSavingReminder] = useState(false);
  const [reminderError, setReminderError] = useState('');

  const [reminderForm, setReminderForm] = useState({
    reminderId: null,
    scheduledDate: '',
    scheduledTime: '10:00',
    autoSend: true,
    phone: '',
    amount: '',
    dueDate: '1st of month',
    lastSent: 'Not sent yet',
    whatsappSent: false,
    upiId: '',
  });

  const showToast = (msg) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(null), 4000);
  };

  // Payment Confirmation Modal State
  const [payTenant, setPayTenant] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('UPI');
  const [payNotes, setPayNotes] = useState('');
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);

  // Tenant Details Modal (Past Payments & Next Payment)
  const [detailTenant, setDetailTenant] = useState(null);

  const parseDateSafe = (str) => {
    if (!str || str === 'Today') return new Date();
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatDateDisplay = (date) => {
    if (!date || isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getTenantPastPayments = (tenant) => {
    if (!tenant) return [];
    const nameLower = (tenant.name || '').trim().toLowerCase();
    return (transactions || [])
      .filter((tx) => {
        if (tx.type !== 'income') return false;
        const title = (tx.title || '').toLowerCase();
        const notes = (tx.notes || '').toLowerCase();
        return (
          (nameLower && title.includes(nameLower)) ||
          (nameLower && notes.includes(nameLower))
        );
      })
      .sort((a, b) => {
        const da = parseDateSafe(a.date) || new Date(a.createdAt || 0);
        const db = parseDateSafe(b.date) || new Date(b.createdAt || 0);
        return db.getTime() - da.getTime();
      });
  };

  const getTenantNextPaymentInfo = (tenant) => {
    if (!tenant) return { label: 'N/A', amount: 0, badge: 'Info', tone: 'slate' };
    const rent = Number(tenant.monthlyRent || 0);
    const pastPayments = getTenantPastPayments(tenant);
    const unpaidReminder = (reminders || []).find(
      (r) =>
        r.status !== 'Paid' &&
        ((r.tenantId !== undefined && r.tenantId === tenant.id) ||
          (r.tenantName || '').trim().toLowerCase() === (tenant.name || '').trim().toLowerCase())
    );

    const latestTx = pastPayments[0];
    let baseDate = latestTx
      ? parseDateSafe(latestTx.date) || parseDateSafe(latestTx.createdAt)
      : parseDateSafe(tenant.moveInDate);

    let nextDate = null;
    if (baseDate) {
      nextDate = new Date(baseDate);
      if (tenant.status === 'Paid' || latestTx) {
        nextDate.setMonth(nextDate.getMonth() + 1);
      }
    } else if (unpaidReminder?.scheduledDate) {
      nextDate = parseDateSafe(unpaidReminder.scheduledDate);
    }

    const amount = Number(unpaidReminder?.amount || rent);

    if (tenant.status !== 'Paid' || unpaidReminder) {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const diffDays = nextDate
        ? Math.ceil((nextDate.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24))
        : 0;
      return {
        label: unpaidReminder?.dueDate
          ? unpaidReminder.dueDate.replace(/^due\s+(on\s+)?/i, '')
          : nextDate
          ? formatDateDisplay(nextDate)
          : 'Due Now',
        amount,
        badge:
          tenant.status === 'Overdue' || (nextDate && diffDays < 0)
            ? 'Overdue'
            : unpaidReminder
            ? 'Reminder Active'
            : 'Due Now',
        tone: 'amber',
      };
    }

    if (!nextDate) {
      return { label: '1st of next month', amount, badge: 'Paid', tone: 'emerald' };
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((nextDate.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
    return {
      label: formatDateDisplay(nextDate),
      amount,
      badge:
        diffDays <= 0
          ? 'Due Today'
          : diffDays <= 5
          ? `In ${diffDays} day(s)`
          : `Upcoming (${diffDays}d)`,
      tone: diffDays <= 0 ? 'amber' : diffDays <= 5 ? 'blue' : 'emerald',
    };
  };

  const handleOpenPayModal = (tenant) => {
    setPayTenant(tenant);
    setPayAmount(tenant.monthlyRent || '');
    setPayMethod('UPI');
    setPayNotes('');
  };

  const handleConfirmTenantPayment = async (e) => {
    e.preventDefault();
    if (!payTenant) return;
    setIsSubmittingPay(true);
    try {
      await confirmTenantPayment(payTenant, {
        amount: Number(payAmount) || payTenant.monthlyRent,
        method: payMethod,
        notes: payNotes,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      });
      showToast(`✅ Payment of ₹${Number(payAmount || payTenant.monthlyRent).toLocaleString('en-IN')} confirmed for ${payTenant.name}!`);
      setPayTenant(null);
    } catch (err) {
      showToast(`❌ Failed to record payment: ${err.message}`);
    } finally {
      setIsSubmittingPay(false);
    }
  };

  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.phone.includes(searchQuery) ||
      tenant.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.room.includes(searchQuery);

    const matchesProp =
      propertyFilter === 'All' || tenant.property === propertyFilter;

    const matchesStatus =
      statusFilter === 'All' || tenant.status === statusFilter;

    return matchesSearch && matchesProp && matchesStatus;
  });

  // Helper to format clean phone number for WhatsApp
  const formatPhoneForWhatsApp = (phone) => {
    if (!phone) return '';
    let digits = phone.toString().replace(/[^0-9]/g, '');
    if (digits.length === 10) {
      digits = '91' + digits;
    }
    return digits;
  };

  // Find existing reminder linked to a tenant
  const getTenantReminder = (tenant) => {
    if (!tenant) return null;
    return (
      reminders.find(
        (r) =>
          r.tenantId === tenant.id ||
          (r.tenantName && r.tenantName.trim().toLowerCase() === tenant.name.trim().toLowerCase())
      ) || null
    );
  };

  // Click on "Remind" button: Opens interactive reminder schedule & auto-send update modal
  const handleOpenRemindModal = (tenant) => {
    setSelectedTenant(tenant);
    setReminderError('');
    const existing = getTenantReminder(tenant);

    const today = getLocalDateString();
    const cleanedDueDate = (existing?.dueDate || '').replace(/^due\s+(on\s+)?/i, '').trim();

    if (existing) {
      setReminderForm({
        reminderId: existing.id || existing._id,
        scheduledDate: existing.scheduledDate || today,
        scheduledTime: existing.scheduledTime || '10:00',
        autoSend: existing.autoSend !== undefined ? existing.autoSend : true,
        phone: existing.phone || tenant.phone || '',
        amount: existing.amount || tenant.monthlyRent || 0,
        dueDate: cleanedDueDate || existing.dueDate || '1st of month',
        lastSent: existing.lastSent || 'Not sent yet',
        whatsappSent: existing.whatsappSent || false,
        upiId: existing.upiId || activeUpiId,
      });
    } else {
      setReminderForm({
        reminderId: null,
        scheduledDate: today,
        scheduledTime: '10:00',
        autoSend: true,
        phone: tenant.phone || '',
        amount: tenant.monthlyRent || 0,
        dueDate: '1st of month',
        lastSent: 'Not scheduled yet',
        whatsappSent: false,
        upiId: activeUpiId,
      });
    }

    setIsReminderModalOpen(true);
  };

  // Build formatted WhatsApp message
  const createWhatsAppText = (tenant, amount, dueDate, upiId = activeUpiId) => {
    const cleanDue = (dueDate || 'Immediate').replace(/^due\s+(on\s+)?/i, '').trim() || 'Immediate';
    return (
      `🔔 *KoshFin Rent Reminder*\n\n` +
      `Hello *${tenant?.name || 'Tenant'}*,\n` +
      `This is an automated friendly reminder regarding your rent for *${tenant?.property || 'Hostel/PG'}*, Room *${tenant?.room || '-'}*.\n\n` +
      `💰 *Amount Due:* ₹${Number(amount || 0).toLocaleString('en-IN')}\n` +
      `📅 *Due Date:* ${cleanDue}\n` +
      `📲 *UPI Payment ID:* \`${upiId}\`\n\n` +
      `Please complete the payment and share the transaction screenshot for instant receipt acknowledgement. 🙏`
    );
  };

  // Handle direct WhatsApp launch
  const handleSendWhatsAppNow = async () => {
    if (!selectedTenant) return;
    const targetPhone = (reminderForm.phone || selectedTenant.phone || '').trim();
    const cleanPhone = formatPhoneForWhatsApp(targetPhone);
    const upiToUse = reminderForm.upiId?.trim() || activeUpiId;
    const message = createWhatsAppText(selectedTenant, reminderForm.amount, reminderForm.dueDate, upiToUse);
    const encoded = encodeURIComponent(message);

    if (reminderForm.reminderId) {
      try {
        await scheduleReminder(reminderForm.reminderId, {
          scheduledDate: reminderForm.scheduledDate,
          scheduledTime: reminderForm.scheduledTime,
          phone: targetPhone,
          amount: Number(reminderForm.amount || selectedTenant.monthlyRent),
          dueDate: reminderForm.dueDate,
          upiId: upiToUse,
          autoSend: reminderForm.autoSend,
        });
        await sendWhatsAppToReminder(reminderForm.reminderId);
      } catch (err) {
        setReminderError(err.message || 'Failed to sync phone/reminder before sending.');
        return;
      }
    }

    if (cleanPhone) {
      window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encoded}`, '_blank');
    }

    showToast(`WhatsApp opened for ${targetPhone}`);
    setIsReminderModalOpen(false);
  };

  // Save / Update Scheduled Date & Time, Phone, Amount, Due Date and Auto-Send setting
  const handleSaveReminderSchedule = async (e) => {
    e.preventDefault();
    if (!selectedTenant) return;

    const trimmedPhone = (reminderForm.phone || '').trim();
    if (!trimmedPhone) {
      setReminderError('Please enter a valid WhatsApp phone number.');
      return;
    }

    const upiToUse = reminderForm.upiId?.trim() || activeUpiId;
    const parsedAmount = Number(reminderForm.amount || selectedTenant.monthlyRent);

    setReminderError('');
    setIsSavingReminder(true);
    try {
      if (reminderForm.reminderId) {
        // Update existing reminder (backend also syncs phone to Tenant record)
        await scheduleReminder(reminderForm.reminderId, {
          scheduledDate: reminderForm.scheduledDate,
          scheduledTime: reminderForm.scheduledTime,
          phone: trimmedPhone,
          amount: parsedAmount,
          dueDate: reminderForm.dueDate,
          upiId: upiToUse,
          autoSend: reminderForm.autoSend,
        });
        setSelectedTenant((prev) => (prev ? { ...prev, phone: trimmedPhone } : prev));
        showToast(
          `Updated reminder & phone for ${selectedTenant.name}: ${reminderForm.scheduledDate} at ${reminderForm.scheduledTime} (Auto: ${
            reminderForm.autoSend ? 'ON' : 'OFF'
          })`
        );
      } else {
        // Create new scheduled reminder (backend also syncs phone to Tenant record)
        await addReminder({
          tenantId: selectedTenant.id,
          tenantName: selectedTenant.name,
          phone: trimmedPhone,
          property: selectedTenant.property,
          room: selectedTenant.room,
          amount: parsedAmount,
          dueDate: reminderForm.dueDate,
          upiId: upiToUse,
          scheduledDate: reminderForm.scheduledDate,
          scheduledTime: reminderForm.scheduledTime,
          autoSend: reminderForm.autoSend,
        });
        setSelectedTenant((prev) => (prev ? { ...prev, phone: trimmedPhone } : prev));
        showToast(
          `Scheduled auto-reminder for ${selectedTenant.name} on ${reminderForm.scheduledDate} at ${reminderForm.scheduledTime}`
        );
      }

      setIsReminderModalOpen(false);
    } catch (err) {
      setReminderError(err.message || 'Failed to save reminder schedule. Please try again.');
    } finally {
      setIsSavingReminder(false);
    }
  };

  const removeTenant = async (id) => {
    if (confirm('Are you sure you want to remove this tenant?')) {
      await deleteTenant(id);
      showToast('Tenant removed from database successfully.');
    }
  };

  return (
    <div className="space-y-4 pb-10 text-[#091E42]">
      {/* Header (Jira Standard Style) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0052CC]" />
            <span>Tenants Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active resident records, unit allocations, and automated WhatsApp reminder schedules.
          </p>
        </div>

        {/* Tenant Allocation Notice: Add tenant is inside the Room section */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage('Rooms')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0052CC] text-xs font-medium rounded-md border border-blue-200 transition cursor-pointer"
          >
            <span>ℹ️ Tenants are assigned directly inside</span>
            <span className="font-bold underline">Rooms</span>
          </button>
        </div>
      </div>

      {/* Toast Notice */}
      {toastNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium rounded-md flex items-center justify-between gap-2 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastNotice}</span>
          </div>
          <button onClick={() => setToastNotice(null)} className="text-emerald-500 hover:text-emerald-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar (Compact Jira Style) */}
      <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tenant by name, phone, or room..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 text-xs text-slate-800 rounded-md border border-slate-300 focus:outline-none focus:border-[#0052CC] focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-[#0052CC]"
          >
            <option value="All">All Properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-[#0052CC]"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>

          <span className="text-xs text-slate-500 font-medium pl-1">
            {filteredTenants.length} tenants
          </span>
        </div>
      </div>

      {/* Tenants Table (Jira Standard Data Table) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">TENANT</th>
                <th className="py-2.5 px-3">UNIT / PROPERTY</th>
                <th className="py-2.5 px-3">LEASE DATES</th>
                <th className="py-2.5 px-3 text-right">MONTHLY RENT</th>
                <th className="py-2.5 px-3">NEXT PAYMENT</th>
                <th className="py-2.5 px-3 text-center">RENT STATUS</th>
                <th className="py-2.5 px-4 text-center">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTenants.map((t) => {
                const rem = getTenantReminder(t);
                const nextInfo = getTenantNextPaymentInfo(t);
                return (
                  <tr
                    key={t.id || t._id}
                    onClick={() => setDetailTenant(t)}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                  >
                    {/* Tenant Profile */}
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-[#0052CC] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {t.name ? t.name[0].toUpperCase() : 'T'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 leading-tight">{t.name}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {t.phone} {t.email ? `· ${t.email}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Room & Property */}
                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-slate-800">Room {t.room}</span>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[140px]">{t.property}</p>
                    </td>

                    {/* Lease */}
                    <td className="py-2.5 px-3 text-[11px] font-medium text-slate-600 whitespace-nowrap">
                      <div>{t.moveInDate || 'Active'}</div>
                      {t.leaseEnd && <div className="text-slate-400">{t.leaseEnd}</div>}
                    </td>

                    {/* Rent */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <span className="font-bold text-xs text-slate-900">
                        ₹{Number(t.monthlyRent || 0).toLocaleString('en-IN')}
                      </span>
                      {t.deposit > 0 && (
                        <p className="text-[10px] text-slate-400">
                          Deposit: ₹{Number(t.deposit).toLocaleString('en-IN')}
                        </p>
                      )}
                    </td>

                    {/* Next Payment */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{nextInfo.label}</div>
                      <span
                        className={`text-[10px] font-bold ${
                          nextInfo.tone === 'amber'
                            ? 'text-amber-600'
                            : nextInfo.tone === 'blue'
                            ? 'text-[#0052CC]'
                            : 'text-emerald-600'
                        }`}
                      >
                        {nextInfo.badge}
                      </span>
                    </td>

                    {/* Status Badge (Jira Lozenges) */}
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          t.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : t.status === 'Overdue'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        <span
                          className={`w-1 h-1 rounded-full ${
                            t.status === 'Paid'
                              ? 'bg-emerald-500'
                              : t.status === 'Overdue'
                              ? 'bg-rose-500'
                              : 'bg-amber-500'
                          }`}
                        />
                        {t.status}
                      </span>
                    </td>

                    {/* Actions: Remind Button & Schedule Pill */}
                    <td className="py-2.5 px-4 text-center">
                      <div className="flex flex-col items-center justify-center gap-1">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            title={`View payment history & details for ${t.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailTenant(t);
                            }}
                            className="p-1 rounded bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-[#5243C2] border border-slate-200 transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            title={`Confirm rent payment received from ${t.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenPayModal(t);
                            }}
                            className="px-2 py-1 rounded bg-blue-50 hover:bg-blue-100 text-[#0052CC] border border-blue-200 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#0052CC]" />
                            <span>Paid</span>
                          </button>

                          <button
                            title="Click to view & update reminder date, time and auto-send on WhatsApp"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenRemindModal(t);
                            }}
                            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3 text-emerald-600" />
                            <span>Remind</span>
                          </button>

                          <button
                            title="Remove Tenant"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeTenant(t.id);
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Schedule Status Sub-Badge */}
                        {rem && rem.autoSend && (
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenRemindModal(t);
                            }}
                            title="Click to update scheduled date/time"
                            className="text-[10px] font-medium text-[#0052CC] bg-blue-50 hover:bg-blue-100 px-1.5 py-0.5 rounded flex items-center gap-0.5 cursor-pointer border border-blue-200 transition"
                          >
                            <Clock className="w-2.5 h-2.5 text-blue-500" />
                            <span>Auto: {rem.scheduledDate || 'Set'} {rem.scheduledTime}</span>
                          </span>
                        )}

                        {rem && rem.whatsappSent && !rem.autoSend && (
                          <span className="text-[10px] font-medium text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-emerald-200">
                            <Check className="w-2.5 h-2.5 text-emerald-600" />
                            <span>Sent Recently</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredTenants.length === 0 && (
            <div className="p-8 text-center text-slate-400 text-xs space-y-1.5">
              <Users className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-700 text-xs">No tenants registered yet</p>
              <p className="max-w-xs mx-auto text-slate-400 text-[11px]">
                To assign a tenant to a unit, navigate to the <strong>Rooms</strong> section and click &quot;+ Assign Tenant&quot; on any available room.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Tenant Details Modal: Past Payments & Next Payment */}
      {detailTenant && (() => {
        const liveTenant =
          tenants.find((t) => (t.id || t._id) === (detailTenant.id || detailTenant._id)) ||
          detailTenant;
        const pastPayments = getTenantPastPayments(liveTenant);
        const totalPaid = pastPayments.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
        const nextInfo = getTenantNextPaymentInfo(liveTenant);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-100 bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#0052CC] text-white font-black text-base flex items-center justify-center shrink-0">
                    {liveTenant.name ? liveTenant.name.slice(0, 2).toUpperCase() : 'T'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-black text-slate-900 truncate">
                        {liveTenant.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          liveTenant.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : liveTenant.status === 'Overdue'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {liveTenant.status || 'Pending'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {liveTenant.phone || 'N/A'}
                      </span>
                      <span>·</span>
                      <span>{liveTenant.property || 'PG'} · Room {liveTenant.room || '-'}</span>
                      <span>·</span>
                      <span>Move-in: {liveTenant.moveInDate || 'Active'}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setDetailTenant(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Total Paid So Far
                    </span>
                    <p className="text-xl font-black text-emerald-800 mt-1">
                      ₹{totalPaid.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-emerald-700/80 mt-0.5">
                      {pastPayments.length} payment(s) recorded
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80">
                    <span className="text-[10px] font-bold text-[#0052CC] uppercase tracking-wider flex items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5" />
                      Next Payment Amount
                    </span>
                    <p className="text-xl font-black text-[#0052CC] mt-1">
                      ₹{Number(nextInfo.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Deposit: ₹{Number(liveTenant.deposit || 0).toLocaleString('en-IN')} ({liveTenant.depositStatus || 'Paid'})
                    </p>
                  </div>

                  <div
                    className={`p-3.5 rounded-2xl border ${
                      nextInfo.tone === 'amber'
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                        nextInfo.tone === 'amber' ? 'text-amber-700' : 'text-slate-600'
                      }`}
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      Next Payment Date
                    </span>
                    <p className="text-base font-black text-slate-900 mt-1">
                      {nextInfo.label}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        nextInfo.tone === 'amber'
                          ? 'bg-amber-100 text-amber-800'
                          : nextInfo.tone === 'blue'
                          ? 'bg-blue-100 text-[#0052CC]'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {nextInfo.badge}
                    </span>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <History className="w-4 h-4 text-[#0052CC]" />
                    <span>Past Payment History</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailTenant(null);
                        handleOpenRemindModal(liveTenant);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Remind / Schedule</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailTenant(null);
                        handleOpenPayModal(liveTenant);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#0052CC] hover:bg-[#0047B3] text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Record Payment</span>
                    </button>
                  </div>
                </div>

                {/* Past Payments Table */}
                {pastPayments.length > 0 ? (
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">
                        <tr>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Description</th>
                          <th className="py-2.5 px-3">Method</th>
                          <th className="py-2.5 px-3">Notes</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {pastPayments.map((tx) => (
                          <tr key={tx.id || tx._id} className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                              {tx.date || 'Today'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700 font-medium">{tx.title}</td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                {tx.method || 'UPI'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-slate-400">{tx.notes || '-'}</td>
                            <td className="py-2.5 px-3 text-right font-extrabold text-emerald-700 whitespace-nowrap">
                              +₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-slate-400">
                    No past payments recorded for this tenant yet.
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-500">
                  {liveTenant.email || 'No email'} · Monthly Rent ₹{Number(liveTenant.monthlyRent || 0).toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailTenant(null)}
                  className="px-4 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Tenant Reminder & Auto-Schedule Update Modal */}
      {isReminderModalOpen && selectedTenant && (() => {
        const isPastDue =
          reminderForm.autoSend &&
          !reminderForm.whatsappSent &&
          isScheduleInPast(reminderForm.scheduledDate, reminderForm.scheduledTime);
        const phoneDiffers =
          selectedTenant.phone &&
          reminderForm.phone.trim() &&
          selectedTenant.phone.trim() !== reminderForm.phone.trim();
        const previewText = createWhatsAppText(
          selectedTenant,
          reminderForm.amount || selectedTenant.monthlyRent,
          reminderForm.dueDate,
          reminderForm.upiId?.trim() || activeUpiId
        ).replace(/\*/g, '').replace(/`/g, '');

        return (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl border border-slate-200 animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-2xl bg-emerald-100/70 text-emerald-800 shrink-0">
                  <MessageSquare className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    Tenant Rent Reminder & Auto-Scheduler
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Update scheduled reminder date, time & automated WhatsApp dispatch.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsReminderModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form (Scrollable Body + Fixed Footer) */}
            <form onSubmit={handleSaveReminderSchedule} className="flex flex-col flex-1 min-h-0">
              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                {/* Tenant Overview Card */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={selectedTenant.avatar}
                      alt={selectedTenant.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-sm text-slate-900 truncate">{selectedTenant.name}</h4>
                      <p className="text-xs text-slate-500 truncate">
                        {selectedTenant.property} · Room {selectedTenant.room}
                      </p>
                      <p className="text-xs font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span>Registered: {selectedTenant.phone || 'Not set'}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Rent Due</span>
                    <p className="text-base font-black text-[#5243C2]">
                      ₹{Number(reminderForm.amount || selectedTenant.monthlyRent).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Current Schedule Status Pill */}
                <div
                  className={`p-3 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 ${
                    reminderForm.whatsappSent
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : isPastDue
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-indigo-50/70 border-indigo-100 text-indigo-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {reminderForm.whatsappSent ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : isPastDue ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-[#5243C2] shrink-0" />
                    )}
                    <span>
                      {reminderForm.whatsappSent
                        ? `Sent: ${reminderForm.lastSent || 'Dispatched'}`
                        : !reminderForm.autoSend
                        ? 'Manual WhatsApp Only (Auto-Send Disabled)'
                        : isPastDue
                        ? `Scheduled time (${reminderForm.scheduledDate} at ${reminderForm.scheduledTime}) has already passed`
                        : `Auto-Scheduled for ${reminderForm.scheduledDate || 'Today'} at ${reminderForm.scheduledTime}`}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border whitespace-nowrap shrink-0 ${
                      reminderForm.whatsappSent
                        ? 'text-emerald-700 border-emerald-200'
                        : isPastDue
                        ? 'text-amber-700 border-amber-200'
                        : 'text-[#5243C2] border-indigo-100'
                    }`}
                  >
                    {reminderForm.whatsappSent
                      ? 'Sent'
                      : !reminderForm.autoSend
                      ? 'Off'
                      : isPastDue
                      ? 'Past Due'
                      : 'Auto Active'}
                  </span>
                </div>

                {reminderError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {reminderError}
                  </div>
                )}

                {/* Registered Phone */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tenant's Registered WhatsApp Number</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={reminderForm.phone}
                    onChange={(e) => {
                      setReminderForm({ ...reminderForm, phone: e.target.value });
                      if (reminderError) setReminderError('');
                    }}
                    placeholder="e.g. 9461196469 or +91 94611 96469"
                    className="w-full px-3.5 py-2.5 text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5243C2]"
                  />
                  {phoneDiffers ? (
                    <p className="text-[11px] font-medium text-amber-700 mt-1">
                      Differs from tenant profile ({selectedTenant.phone}). Saving will update both the reminder and tenant record.
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Updating this number also updates the tenant's registered phone in the database.
                    </p>
                  )}
                </div>

                {/* Date & Time Picker */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Reminder Date</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={reminderForm.scheduledDate}
                      onChange={(e) => setReminderForm({ ...reminderForm, scheduledDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5243C2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Reminder Time</span>
                    </label>
                    <input
                      type="time"
                      required
                      value={reminderForm.scheduledTime}
                      onChange={(e) => setReminderForm({ ...reminderForm, scheduledTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5243C2]"
                    />
                  </div>
                </div>

                {/* Amount & Due Date Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Rent Amount (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={reminderForm.amount}
                      onChange={(e) => setReminderForm({ ...reminderForm, amount: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5243C2]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Due Date Tag
                    </label>
                    <input
                      type="text"
                      value={reminderForm.dueDate}
                      onChange={(e) => setReminderForm({ ...reminderForm, dueDate: e.target.value })}
                      placeholder="e.g. 1st of month"
                      className="w-full px-3.5 py-2.5 text-xs font-medium text-slate-800 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#5243C2]"
                    />
                  </div>
                </div>

                {/* Auto Send Toggle */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-emerald-950">
                      Automatically Send on WhatsApp (Based on Date & Time)
                    </p>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Background engine will trigger dispatch when this date & time arrives.
                    </p>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={reminderForm.autoSend}
                      onChange={(e) => setReminderForm({ ...reminderForm, autoSend: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
                  </label>
                </div>

                {/* Message Live Preview */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px]">
                  <p className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                    <span>WhatsApp Message Preview:</span>
                  </p>
                  <div className="whitespace-pre-line font-mono bg-white p-2.5 rounded-xl border border-slate-200 text-[11px] text-slate-700">
                    {previewText}
                  </div>
                </div>
              </div>

              {/* Action Buttons (Fixed Footer) */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 shrink-0">
                <button
                  type="button"
                  disabled={isSavingReminder}
                  onClick={handleSendWhatsAppNow}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 disabled:opacity-50 text-emerald-700 border border-emerald-200 flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send WhatsApp Now</span>
                </button>

                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsReminderModalOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/70 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingReminder}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#5243C2] hover:bg-[#4335a9] disabled:opacity-50 text-white shadow-md shadow-indigo-200 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isSavingReminder ? 'Saving...' : 'Update & Save Schedule'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
        );
      })()}

      {/* Confirm Tenant Rent Payment Modal */}
      {payTenant && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Record Rent Payment</h3>
                  <p className="text-[11px] text-slate-500">Collect rent and update live ledger balances</p>
                </div>
              </div>
              <button
                onClick={() => setPayTenant(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleConfirmTenantPayment} className="p-4 space-y-3.5">
              <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">{payTenant.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {payTenant.property || 'PG'} · Room {payTenant.room || 'General'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase block">Monthly Rent</span>
                  <span className="text-sm font-extrabold text-[#0052CC]">
                    ₹{Number(payTenant.monthlyRent || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Received Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    required
                    min="1"
                    className="w-full pl-7 pr-3 py-2 text-sm font-semibold rounded-lg border border-slate-300 focus:outline-none focus:border-[#0052CC]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'UPI', label: 'UPI / QR Code', icon: Smartphone },
                    { id: 'Cash', label: 'Cash', icon: Banknote },
                    { id: 'Bank Transfer', label: 'Bank / IMPS', icon: CreditCard },
                    { id: 'Cheque', label: 'Cheque / Other', icon: Check },
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSel = payMethod === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setPayMethod(m.id)}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2 transition cursor-pointer ${
                          isSel
                            ? 'border-[#0052CC] bg-blue-50/60 text-[#0052CC] font-bold shadow-xs'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700 font-medium'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isSel ? 'text-[#0052CC]' : 'text-slate-500'}`} />
                        <span className="text-xs">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Transaction Notes / Reference (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Google Pay / PhonePe ref ID or cash receipt"
                  value={payNotes}
                  onChange={(e) => setPayNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:border-[#0052CC]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayTenant(null)}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingPay}
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-sm flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {isSubmittingPay
                      ? 'Recording...'
                      : `Confirm & Record ₹${Number(payAmount || 0).toLocaleString('en-IN')}`}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
