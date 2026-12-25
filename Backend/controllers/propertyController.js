import Property from '../models/Property.js';
import Room from '../models/Room.js';
import Tenant from '../models/Tenant.js';
import { buildIdFilter } from '../utils/filterHelper.js';

// @desc    Get all properties
// @route   GET /api/properties
export const getProperties = async (req, res, next) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    res.json({ success: true, count: properties.length, data: properties });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single property by id or _id
// @route   GET /api/properties/:id
export const getPropertyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);
    const property = await Property.findOne(filter);

    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    res.json({ success: true, data: property });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new property
// @route   POST /api/properties
export const createProperty = async (req, res, next) => {
  try {
    const totalRooms = Number(req.body.totalRooms) || 10;
    const occupiedRooms = Number(req.body.occupiedRooms) || 0;
    const vacantRooms = Math.max(0, totalRooms - occupiedRooms);
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const price = Number(req.body.price) || 7500;
    const monthlyRent = Number(req.body.monthlyRent) || occupiedRooms * price;

    // Generate unique numeric id if not provided
    const lastProp = await Property.findOne().sort({ id: -1 });
    const nextId = (lastProp?.id || 0) + 1;

    const newProperty = await Property.create({
      ...req.body,
      id: req.body.id || nextId,
      totalRooms,
      occupiedRooms,
      vacantRooms,
      occupancyRate,
      price,
      monthlyRent,
      rating: req.body.rating || 4.8,
      reviews: req.body.reviews || 1,
      status: req.body.status || 'Active',
      image: req.body.image || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80',
      amenities: req.body.amenities || ['WiFi', 'Food', 'AC', 'Power Backup'],
      rules: req.body.rules || ['Gate closes at 11 PM', 'Notice 30 days'],
      roomTypes: req.body.roomTypes || [
        { type: 'Double Sharing', rent: price, deposit: price * 2, available: 2 },
      ],
    });

    res.status(201).json({ success: true, data: newProperty });
  } catch (error) {
    next(error);
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
export const updateProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const updated = await Property.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete property (blocks if rooms or tenants are still assigned)
// @route   DELETE /api/properties/:id
export const deleteProperty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = buildIdFilter(id);

    const existing = await Property.findOne(filter);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    const [roomCount, tenantCount] = await Promise.all([
      Room.countDocuments({
        $or: [
          ...(existing.id !== undefined ? [{ propertyId: existing.id }] : []),
          ...(existing.name ? [{ propertyName: existing.name }] : []),
        ],
      }),
      Tenant.countDocuments({
        $or: [
          ...(existing.id !== undefined ? [{ propertyId: existing.id }] : []),
          ...(existing.name ? [{ property: existing.name }] : []),
        ],
      }),
    ]);

    if (roomCount > 0 || tenantCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete "${existing.name}" while ${roomCount} room(s) and ${tenantCount} tenant(s) are still linked. Remove or reassign them first.`,
      });
    }

    const deleted = await Property.findOneAndDelete({ _id: existing._id });
    res.json({ success: true, message: 'Property deleted successfully', data: deleted });
  } catch (error) {
    next(error);
  }
};
