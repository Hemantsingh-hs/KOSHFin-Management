import mongoose from 'mongoose';

/**
 * Safely builds an ID query filter that works for both:
 * 1) MongoDB 24-hex-char ObjectIds (e.g. '6adb653f34f9267659238a3a')
 * 2) Numeric IDs (e.g. 1, 2, 101, '1')
 * Prevents Mongoose CastError on invalid ObjectId formats.
 */
export const buildIdFilter = (id) => {
  if (!id) return {};
  if (mongoose.Types.ObjectId.isValid(id) && id.toString().length === 24) {
    return { _id: id };
  }
  return { id: Number(id) };
};
