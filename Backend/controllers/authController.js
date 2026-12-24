import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'koshfin_secret_jwt_key_2026_secure', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { name, firstName, lastName, displayName, email, password, phone, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const fullName = name || `${firstName || ''} ${lastName || ''}`.trim() || 'User';
    const initials = (firstName ? firstName[0] : fullName[0] || 'U') + (lastName ? lastName[0] : '');

    const user = await User.create({
      name: fullName,
      displayName: displayName || firstName || fullName.split(' ')[0],
      email,
      password,
      phone: phone || '+91 98765 43210',
      role: role || 'Property Owner & Finance Manager',
      initials: initials.toUpperCase(),
      location: 'Bangalore, India',
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        displayName: user.displayName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        initials: user.initials,
        location: user.location,
        avatar: user.avatar,
        upiId: user.upiId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        displayName: user.displayName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        initials: user.initials,
        location: user.location,
        avatar: user.avatar,
        upiId: user.upiId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    // If authenticated via middleware
    if (req.user) {
      return res.json({ success: true, user: req.user });
    }

    // Default fallback to first user in database
    const user = await User.findOne().select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'No user registered yet' });
    }

    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile & settings
// @route   PUT /api/auth/profile
export const updateProfile = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      user = await User.findOne();
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const fields = ['name', 'displayName', 'email', 'phone', 'location', 'avatar', 'upiId', 'autoReminders', 'reminderDaysBefore', 'customMessage'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    if (req.body.name) {
      const parts = req.body.name.trim().split(' ');
      user.initials = (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        displayName: user.displayName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        initials: user.initials,
        location: user.location,
        avatar: user.avatar,
        upiId: user.upiId,
        autoReminders: user.autoReminders,
        reminderDaysBefore: user.reminderDaysBefore,
        customMessage: user.customMessage,
      },
    });
  } catch (error) {
    next(error);
  }
};
