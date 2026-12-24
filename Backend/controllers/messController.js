import MessMenu from '../models/MessMenu.js';

// @desc    Get mess menu and attendance
// @route   GET /api/mess
export const getMessMenu = async (req, res, next) => {
  try {
    let mess = await MessMenu.findOne();
    if (!mess) {
      // Create default if not exists
      mess = await MessMenu.create({
        days: [
          { day: 'Monday', breakfast: 'Idli Sambar + Vada + Filter Coffee', lunch: 'Rice, Dal Tadka, Bhindi Masala, Curd', dinner: 'Paneer Butter Masala, Roti, Jeera Rice, Gulab Jamun' },
          { day: 'Tuesday', breakfast: 'Poha + Sev + Masala Chai + Boiled Egg', lunch: 'Rajma Chawal, Aloo Gobi, Papad', dinner: 'Egg Curry / Malai Kofta, Chapati, Rice, Kheer' },
          { day: 'Wednesday', breakfast: 'Masala Dosa + Coconut Chutney + Coffee', lunch: 'South Indian Thali, Rasam, Poriyal, Curd Rice', dinner: 'Chicken Biryani / Veg Pulao, Raita, Salan' },
          { day: 'Thursday', breakfast: 'Aloo Paratha + Curd + Pickle + Chai', lunch: 'Chole Bhature, Onion Salad, Buttermilk', dinner: 'Dal Makhani, Mix Veg, Phulka, Rice' },
          { day: 'Friday', breakfast: 'Uttapam + Tomato Chutney + Tea', lunch: 'Lemon Rice, Sambar, Potato Fry, Curd', dinner: 'Kadai Paneer / Fish Fry, Naan, Pulao, Halwa' },
          { day: 'Saturday', breakfast: 'Puri Bhaji + Halwa + Coffee', lunch: 'Veg Fried Rice + Manchurian Gravy', dinner: 'Special Khichdi, Kadhi, Papad, Aloo Chokha' },
          { day: 'Sunday', breakfast: 'Special Chole Kulche / Upma + Chai', lunch: 'Special Feast (Chicken Sukka / Paneer Tikka Thali)', dinner: 'Light Dinner: Veg Biryani, Mirchi Salan, Ice Cream' },
        ],
        todayAttendance: {
          breakfast: 24,
          lunch: 19,
          snacks: 21,
          dinner: 26,
        },
      });
    }

    res.json({ success: true, data: mess });
  } catch (error) {
    next(error);
  }
};

// @desc    Update mess menu
// @route   PUT /api/mess/menu
export const updateMessMenu = async (req, res, next) => {
  try {
    const { days } = req.body;
    let mess = await MessMenu.findOne();
    if (!mess) {
      mess = new MessMenu();
    }
    mess.days = days;
    await mess.save();
    res.json({ success: true, message: 'Menu updated', data: mess });
  } catch (error) {
    next(error);
  }
};

// @desc    Update mess attendance
// @route   PUT /api/mess/attendance
export const updateAttendance = async (req, res, next) => {
  try {
    const { todayAttendance } = req.body;
    let mess = await MessMenu.findOne();
    if (!mess) {
      mess = new MessMenu();
    }
    mess.todayAttendance = { ...mess.todayAttendance, ...todayAttendance };
    await mess.save();
    res.json({ success: true, message: 'Attendance updated', data: mess });
  } catch (error) {
    next(error);
  }
};
