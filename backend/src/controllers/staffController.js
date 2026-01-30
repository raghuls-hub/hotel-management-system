const User = require('../models/User');

// @desc    Get all staff
// @route   GET /api/staff
// @access  Private/Admin
exports.getStaff = async (req, res) => {
  try {
    // Only get non-admin users as they are the regular staff
    const staff = await User.find({ role: { $ne: 'admin' } });
    res.status(200).json({ success: true, count: staff.length, data: staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Add new staff member
// @route   POST /api/staff
// @access  Private/Admin
exports.addStaff = async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;

    // Validate role
    if (role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot create admin users here' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      role: role || 'housekeeping'
      // Password is intentionally omitted for regular staff
    });

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    console.error('Backend: addStaff error:', err);
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    // Return the full message for debugging
    res.status(400).json({ 
      success: false, 
      message: err.message,
      errors: err.errors ? Object.values(err.errors).map(e => e.message) : undefined
    });
  }
};

// @desc    Update staff details
// @route   PUT /api/staff/:id
// @access  Private/Admin
exports.updateStaff = async (req, res) => {
  try {
    let user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    // Don't allow password updates through this route
    const { name, email, phone, role } = req.body;
    
    user = await User.findByIdAndUpdate(req.params.id, { name, email, phone, role }, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete staff member
// @route   DELETE /api/staff/:id
// @access  Private/Admin
exports.deleteStaff = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    await user.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
