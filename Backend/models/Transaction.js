import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['income', 'expense'],
      default: 'income',
    },
    category: {
      type: String,
      default: 'Income',
    },
    date: {
      type: String,
      default: () => new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    },
    method: {
      type: String,
      default: 'UPI',
    },
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      default: 'Completed',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Transaction', transactionSchema);
