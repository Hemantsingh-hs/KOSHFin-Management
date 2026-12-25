import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true }, // e.g. 101, 102, 201
    propertyId: { type: Number, index: true },
    propertyName: { type: String, default: '' },
    floor: { type: String, default: '1st Floor' },
    type: { type: String, default: 'Double Sharing' },
    rent: { type: Number, default: 7500 },
    occupants: [{ type: String }],
    capacity: { type: Number, default: 2 },
    status: { type: String, default: 'Vacant' }, // Occupied, Available, Vacant
    ac: { type: Boolean, default: false },
    attachedBath: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Room', roomSchema);
