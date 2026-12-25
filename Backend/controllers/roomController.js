import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import Reminder from '../models/Reminder.js';
import { buildIdFilter } from '../utils/filterHelper.js';

const deriveCapacityFromType = (type = '') => {
  const normalized = String(type).toLowerCase();
  if (normalized.includes('single') || normalized.includes('studio')) return 1;
  if (normalized.includes('triple')) return 3;
  if (normalized.includes('quad') || normalized.includes('four')) return 4;
  return 2; // Double Sharing / default
};

const computeRoomStatus = (occupantCount, capacity) => {
  if (occupantCount <= 0) return 'Vacant';
  if (capacity && occupantCount >= capacity) return 'Occupied';
  return 'Available';
};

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
    const rawId = req.body.id;
    const roomId = rawId !== undefined && rawId !== '' ? Number(rawId) : NaN;

    if (!Number.isInteger(roomId) || roomId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid positive room number.',
      });
    }

    const existingRoom = await Room.findOne({ id: roomId });
    if (existingRoom) {
      return res.status(409).json({
        success: false,
        message: `Room number ${roomId} already exists${existingRoom.propertyName ? ` in ${existingRoom.propertyName}` : ''}. Please use a unique room number.`,
      });
    }

    const capacity =
      req.body.capacity !== undefined && Number(req.body.capacity) > 0
        ? Math.floor(Number(req.body.capacity))
        : deriveCapacityFromType(req.body.type);
    const occupants = Array.isArray(req.body.occupants) ? req.body.occupants : [];
    const status = computeRoomStatus(occupants.length, capacity);

    const newRoom = await Room.create({
      ...req.body,
      id: roomId,
      propertyId: Number(req.body.propertyId) || 1,
      capacity,
      status,
      occupants,
    });
    res.status(201).json({ success: true, data: newRoom });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Room number ${req.body.id} already exists. Please use a unique room number.`,
      });
    }
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
export const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const existing = await Room.findOne(filter);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const updateData = { ...req.body };

    if (req.body.id !== undefined && req.body.id !== '') {
      const newRoomId = Number(req.body.id);
      if (!Number.isInteger(newRoomId) || newRoomId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Room number must be a valid positive number.',
        });
      }

      const duplicate = await Room.findOne({
        id: newRoomId,
        _id: { $ne: existing._id },
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Room number ${newRoomId} already exists${duplicate.propertyName ? ` in ${duplicate.propertyName}` : ''}. Please use a unique room number.`,
        });
      }
      updateData.id = newRoomId;
    }

    const currentOccupants = Array.isArray(updateData.occupants)
      ? updateData.occupants
      : existing.occupants || [];

    if (updateData.capacity !== undefined && updateData.capacity !== '') {
      const parsedCap = Math.floor(Number(updateData.capacity));
      if (!Number.isInteger(parsedCap) || parsedCap <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Room capacity must be a valid positive number.',
        });
      }
      if (parsedCap < currentOccupants.length) {
        return res.status(409).json({
          success: false,
          message: `Cannot reduce capacity to ${parsedCap}; Room ${existing.id} currently has ${currentOccupants.length} occupants.`,
        });
      }
      updateData.capacity = parsedCap;
    } else if (updateData.type && updateData.type !== existing.type) {
      const derivedCap = deriveCapacityFromType(updateData.type);
      if (derivedCap < currentOccupants.length) {
        return res.status(409).json({
          success: false,
          message: `Cannot change room type to ${updateData.type} (${derivedCap} bed${derivedCap > 1 ? 's' : ''}); Room ${existing.id} currently has ${currentOccupants.length} occupants.`,
        });
      }
      updateData.capacity = derivedCap;
    }

    const effectiveCap = updateData.capacity ?? existing.capacity ?? deriveCapacityFromType(existing.type);
    updateData.status = computeRoomStatus(currentOccupants.length, effectiveCap);

    const updated = await Room.findOneAndUpdate({ _id: existing._id }, updateData, {
      new: true,
      runValidators: true,
    });

    // Sync renamed room number to linked Tenant and Reminder records
    if (String(updated.id) !== String(existing.id)) {
      const oldRoomStr = String(existing.id);
      const newRoomStr = String(updated.id);
      await Promise.all([
        Tenant.updateMany({ room: oldRoomStr }, { room: newRoomStr }),
        Reminder.updateMany({ room: oldRoomStr }, { room: newRoomStr }),
      ]);
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Room number ${req.body.id} already exists. Please use a unique room number.`,
      });
    }
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
export const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const existing = await Room.findOne(filter);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const linkedTenants = await Tenant.countDocuments({ room: String(existing.id) });
    const occupantCount = Math.max(existing.occupants?.length || 0, linkedTenants);
    if (occupantCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete Room ${existing.id} while ${occupantCount} tenant(s) are assigned. Move or remove them first.`,
      });
    }

    const deleted = await Room.findOneAndDelete({ _id: existing._id });
    res.json({ success: true, message: 'Room deleted successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
