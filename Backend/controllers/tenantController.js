import Tenant from '../models/Tenant.js';
import Room from '../models/Room.js';
import Property from '../models/Property.js';
import Reminder from '../models/Reminder.js';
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

const computeRoomStatus = (occupantCount, capacity) => {
  if (occupantCount <= 0) return 'Vacant';
  if (capacity && occupantCount >= capacity) return 'Occupied';
  return 'Available';
};

const findRoomByNumber = async (roomVal) => {
  if (roomVal === undefined || roomVal === null || String(roomVal).trim() === '') return null;
  const roomNum = Number(String(roomVal).trim());
  if (isNaN(roomNum)) return null;
  return Room.findOne({ id: roomNum });
};

// @desc    Create new tenant (and assign to Room with capacity check)
// @route   POST /api/tenants
export const createTenant = async (req, res, next) => {
  try {
    const tenantName = (req.body.name || '').trim();
    if (!tenantName) {
      return res.status(400).json({ success: false, message: 'Tenant name is required.' });
    }

    let targetRoom = null;
    if (req.body.room !== undefined && String(req.body.room).trim() !== '') {
      targetRoom = await findRoomByNumber(req.body.room);
      if (targetRoom) {
        const cap = Number(targetRoom.capacity) || 2;
        const currentOccupants = targetRoom.occupants || [];
        const alreadyAssigned = currentOccupants.some(
          (occ) => occ && occ.trim().toLowerCase() === tenantName.toLowerCase()
        );
        if (!alreadyAssigned && currentOccupants.length >= cap) {
          return res.status(409).json({
            success: false,
            message: `Room ${targetRoom.id} is already full (${currentOccupants.length}/${cap} beds occupied). Please select an available room.`,
          });
        }
      }
    }

    const lastTenant = await Tenant.findOne().sort({ id: -1 });
    const nextId = (lastTenant?.id || 0) + 1;

    const newTenant = await Tenant.create({
      ...req.body,
      id: req.body.id || nextId,
      name: tenantName,
      property: targetRoom?.propertyName || req.body.property || '',
      propertyId: targetRoom?.propertyId ?? req.body.propertyId,
      room: targetRoom ? String(targetRoom.id) : String(req.body.room || '').trim(),
      status: req.body.status || 'Pending',
      depositStatus: req.body.depositStatus || 'Paid',
      avatar: req.body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    });

    // Auto-update Room occupants if room is assigned
    if (targetRoom) {
      if (!targetRoom.occupants) targetRoom.occupants = [];
      const alreadyAssigned = targetRoom.occupants.some(
        (occ) => occ && occ.trim().toLowerCase() === newTenant.name.toLowerCase()
      );
      if (!alreadyAssigned) {
        targetRoom.occupants.push(newTenant.name);
      }
      targetRoom.status = computeRoomStatus(
        targetRoom.occupants.length,
        Number(targetRoom.capacity) || 2
      );
      await targetRoom.save();
    }

    res.status(201).json({ success: true, data: newTenant });
  } catch (error) {
    next(error);
  }
};

// @desc    Update tenant (syncs room occupancy & reminder details)
// @route   PUT /api/tenants/:id
export const updateTenant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const existing = await Tenant.findOne(filter);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tenant not found' });
    }

    const oldRoomStr = String(existing.room || '').trim();
    const newRoomStr =
      req.body.room !== undefined ? String(req.body.room).trim() : oldRoomStr;
    const newName =
      req.body.name !== undefined ? String(req.body.name).trim() : existing.name;
    const isMovingRoom = newRoomStr !== oldRoomStr;

    let newRoomDoc = null;
    if (isMovingRoom && newRoomStr) {
      newRoomDoc = await findRoomByNumber(newRoomStr);
      if (newRoomDoc) {
        const cap = Number(newRoomDoc.capacity) || 2;
        const currentOccupants = newRoomDoc.occupants || [];
        const alreadyInNew = currentOccupants.some(
          (occ) => occ && occ.trim().toLowerCase() === newName.toLowerCase()
        );
        if (!alreadyInNew && currentOccupants.length >= cap) {
          return res.status(409).json({
            success: false,
            message: `Room ${newRoomDoc.id} is already full (${currentOccupants.length}/${cap} beds occupied).`,
          });
        }
      }
    }

    const updatePayload = {
      ...req.body,
      ...(newRoomDoc && {
        room: String(newRoomDoc.id),
        property: newRoomDoc.propertyName || req.body.property || existing.property,
        propertyId: newRoomDoc.propertyId ?? existing.propertyId,
      }),
    };

    const updated = await Tenant.findOneAndUpdate(filter, updatePayload, { new: true });

    // Sync room occupants when moving rooms or renaming tenant
    if (isMovingRoom) {
      if (oldRoomStr) {
        const oldRoomDoc = await findRoomByNumber(oldRoomStr);
        if (oldRoomDoc && oldRoomDoc.occupants) {
          oldRoomDoc.occupants = oldRoomDoc.occupants.filter(
            (occ) => occ && occ.trim().toLowerCase() !== existing.name.trim().toLowerCase()
          );
          oldRoomDoc.status = computeRoomStatus(
            oldRoomDoc.occupants.length,
            Number(oldRoomDoc.capacity) || 2
          );
          await oldRoomDoc.save();
        }
      }
      if (newRoomDoc) {
        if (!newRoomDoc.occupants) newRoomDoc.occupants = [];
        const alreadyInNew = newRoomDoc.occupants.some(
          (occ) => occ && occ.trim().toLowerCase() === updated.name.trim().toLowerCase()
        );
        if (!alreadyInNew) {
          newRoomDoc.occupants.push(updated.name);
        }
        newRoomDoc.status = computeRoomStatus(
          newRoomDoc.occupants.length,
          Number(newRoomDoc.capacity) || 2
        );
        await newRoomDoc.save();
      }
    } else if (newName !== existing.name && oldRoomStr) {
      const sameRoom = await findRoomByNumber(oldRoomStr);
      if (sameRoom && sameRoom.occupants) {
        sameRoom.occupants = sameRoom.occupants.map((occ) =>
          occ && occ.trim().toLowerCase() === existing.name.trim().toLowerCase()
            ? updated.name
            : occ
        );
        await sameRoom.save();
      }
    }

    // Keep linked reminder contact/room/name fields in sync with the tenant record
    const reminderSync = {};
    if (req.body.phone !== undefined && String(req.body.phone).trim()) {
      reminderSync.phone = String(req.body.phone).trim();
    }
    if (isMovingRoom) {
      reminderSync.room = updated.room;
      reminderSync.property = updated.property;
    }
    if (newName !== existing.name) {
      reminderSync.tenantName = updated.name;
    }
    if (Object.keys(reminderSync).length > 0) {
      await Reminder.updateMany(
        {
          $or: [
            ...(updated.id !== undefined ? [{ tenantId: updated.id }] : []),
            ...(existing.name ? [{ tenantName: existing.name }] : []),
          ],
        },
        reminderSync
      );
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

    // Auto-remove from Room occupants and recompute status accurately
    if (deleted && deleted.room) {
      const room = await findRoomByNumber(deleted.room);
      if (room && room.occupants) {
        room.occupants = room.occupants.filter(
          (occ) => occ && occ.trim().toLowerCase() !== deleted.name.trim().toLowerCase()
        );
        room.status = computeRoomStatus(
          room.occupants.length,
          Number(room.capacity) || 2
        );
        await room.save();
      }
    }

    res.json({ success: true, message: 'Tenant removed successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
