import Room from '../models/Room.js';
import { buildIdFilter } from '../utils/filterHelper.js';

// @desc    Get all rooms (optional filter by propertyId)
// @route   GET /api/rooms
export const getRooms = async (req, res, next) => {
  try {
    const { propertyId } = req.query;
    const filter = {};
    if (propertyId) {
      filter.propertyId = Number(propertyId);
    }
    const rooms = await Room.find(filter).sort({ id: 1 });
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new room
// @route   POST /api/rooms
export const createRoom = async (req, res, next) => {
  try {
    const roomId = Number(req.body.id) || Date.now() % 1000;
    const newRoom = await Room.create({
      ...req.body,
      id: roomId,
      propertyId: Number(req.body.propertyId) || 1,
      status: req.body.status || 'Vacant',
      occupants: req.body.occupants || [],
    });
    res.status(201).json({ success: true, data: newRoom });
  } catch (error) {
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const updated = await Room.findOneAndUpdate(filter, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const deleted = await Room.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    res.json({ success: true, message: 'Room deleted successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
