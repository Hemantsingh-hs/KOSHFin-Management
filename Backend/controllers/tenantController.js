import Tenant from '../models/Tenant.js';
import Room from '../models/Room.js';
import Property from '../models/Property.js';
import { buildIdFilter } from '../utils/filterHelper.js';

// @desc    Get all tenants
// @route   GET /api/tenants
export const getTenants = async (req, res, next) => {
  try {
    const tenants = await Tenant.find().sort({ createdAt: -1 });
    res.json({ success: true, count: tenants.length, data: tenants });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new tenant (and assign to Room)
// @route   POST /api/tenants
export const createTenant = async (req, res, next) => {
  try {
    const lastTenant = await Tenant.findOne().sort({ id: -1 });
    const nextId = (lastTenant?.id || 0) + 1;

    const newTenant = await Tenant.create({
      ...req.body,
      id: req.body.id || nextId,
      status: req.body.status || 'Paid',
      depositStatus: req.body.depositStatus || 'Paid',
      avatar: req.body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    });

    // Auto-update Room occupants if room is assigned
    if (newTenant.room) {
      const roomNum = Number(newTenant.room);
      const room = await Room.findOne({
        $or: [{ id: isNaN(roomNum) ? -1 : roomNum }],
      });
      if (room) {
        if (!room.occupants) room.occupants = [];
        if (!room.occupants.includes(newTenant.name)) {
          room.occupants.push(newTenant.name);
        }
        if (room.capacity && room.occupants.length >= room.capacity) {
          room.status = 'Occupied';
        } else if (room.occupants.length > 0) {
          room.status = 'Available';
        }
        await room.save();
      }
    }

    res.status(201).json({ success: true, data: newTenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tenant
// @route   PUT /api/tenants/:id
export const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const updated = await Tenant.findOneAndUpdate(filter, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete tenant (and unassign from Room)
// @route   DELETE /api/tenants/:id
export const deleteTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const deleted = await Tenant.findOneAndDelete(filter);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    // Auto-remove from Room occupants
    if (deleted && deleted.room) {
      const roomNum = Number(deleted.room);
      const room = await Room.findOne({
        $or: [{ id: isNaN(roomNum) ? -1 : roomNum }],
      });
      if (room && room.occupants) {
        room.occupants = room.occupants.filter((occ) => occ !== deleted.name);
        if (room.occupants.length === 0) {
          room.status = 'Vacant';
        } else {
          room.status = 'Available';
        }
        await room.save();
      }
    }

    res.json({ success: true, message: 'Tenant removed successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
