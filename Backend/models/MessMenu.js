import mongoose from 'mongoose';

const messMenuSchema = new mongoose.Schema(
  {
    days: [
      {
        day: { type: String, required: true },
        breakfast: { type: String, default: '' },
        lunch: { type: String, default: '' },
        dinner: { type: String, default: '' },
      },
    ],
    todayAttendance: {
      breakfast: { type: Number, default: 24 },
      lunch: { type: Number, default: 19 },
      snacks: { type: Number, default: 21 },
      dinner: { type: Number, default: 26 },
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('MessMenu', messMenuSchema);
