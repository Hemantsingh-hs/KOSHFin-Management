import mongoose from 'mongoose';

const roomTypeSchema = new mongoose.Schema({
  type: { type: String, required: true },
  rent: { type: Number, required: true },
  deposit: { type: Number, default: 0 },
  available: { type: Number, default: 0 },
});

const propertySchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, default: 'PG' },
    gender: { type: String, default: 'Coliving' },
    address: { type: String, default: '' },
    shortAddress: { type: String, default: '' },
    city: { type: String, default: 'Bangalore' },
    location: { type: String, default: '' },
    distance: { type: String, default: '0.5 km' },
    totalRooms: { type: Number, default: 10 },
    occupiedRooms: { type: Number, default: 0 },
    vacantRooms: { type: Number, default: 10 },
    monthlyRent: { type: Number, default: 0 },
    pendingRent: { type: Number, default: 0 },
    occupancyRate: { type: Number, default: 0 },
    status: { type: String, default: 'Active' },
    rating: { type: Number, default: 4.8 },
    reviews: { type: Number, default: 1 },
    price: { type: Number, default: 7500 },
    food: { type: Boolean, default: true },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80',
    },
    amenities: [{ type: String }],
    rules: [{ type: String }],
    description: { type: String, default: '' },
    roomTypes: [roomTypeSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.model('Property', propertySchema);
