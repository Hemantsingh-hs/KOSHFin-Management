import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    time: { type: String, default: 'Just now' },
    type: {
      type: String,
      enum: ['alert', 'success', 'info', 'warning'],
      default: 'info',
    },
    read: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Notification', notificationSchema);
