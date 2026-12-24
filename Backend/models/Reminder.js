import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    tenantId: { type: Number },
    tenantName: { type: String, required: true },
    property: { type: String, default: '' },
    room: { type: String, default: '' },
    amount: { type: Number, required: true },
    dueDate: { type: String, default: 'Tomorrow' },
    status: { type: String, enum: ['Pending', 'Overdue', 'Paid'], default: 'Pending' },
    phone: { type: String, default: '' },
    scheduledDate: { type: String, default: '' },
    scheduledTime: { type: String, default: '' },
    scheduledDateTime: { type: Date },
    autoSend: { type: Boolean, default: true },
    whatsappSent: { type: Boolean, default: false },
    whatsappStatus: {
      type: String,
      enum: ['Pending', 'Scheduled', 'Sent', 'Failed'],
      default: 'Pending',
    },
    customMessage: { type: String, default: '' },
    upiId: { type: String, default: 'koshfin@okhdfcbank' },
    lastSent: { type: String, default: 'Not sent yet' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Reminder', reminderSchema);
