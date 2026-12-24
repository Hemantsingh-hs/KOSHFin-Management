import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: 'Arjun Rao',
    },
    displayName: {
      type: String,
      default: 'Hemant',
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
    },
    role: {
      type: String,
      default: 'Property Owner & Finance Manager',
    },
    initials: {
      type: String,
      default: 'AR',
    },
    location: {
      type: String,
      default: 'Koramangala, Bangalore',
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    },
    upiId: {
      type: String,
      default: 'koshfin@okhdfcbank',
    },
    autoReminders: {
      type: Boolean,
      default: true,
    },
    reminderDaysBefore: {
      type: Number,
      default: 3,
    },
    customMessage: {
      type: String,
      default: 'Dear {tenant}, friendly reminder that rent for {property} Room {room} of ₹{amount} is due.',
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password helper
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
