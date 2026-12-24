import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    property: { type: String, default: '' },
    propertyId: { type: Number },
    room: { type: String, default: '' },
    moveInDate: { type: String, default: '' },
    leaseEnd: { type: String, default: '' },
    monthlyRent: { type: Number, default: 0 },
    deposit: { type: Number, default: 0 },
    depositStatus: { type: String, default: 'Paid' },
    status: { type: String, default: 'Paid' }, // Paid, Pending, Overdue
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    },
    workplace: { type: String, default: '' },
    emergencyContact: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Tenant', tenantSchema);
