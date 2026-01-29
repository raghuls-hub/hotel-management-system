const Housekeeping = require('../models/Housekeeping');
const Room = require('../models/Room');

// @desc    Get all housekeeping tasks
// @route   GET /api/housekeeping
// @access  Private
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Housekeeping.find().populate('room').populate('assignedTo');
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Update task status
// @route   PUT /api/housekeeping/:id
// @access  Private
exports.updateTaskStatus = async (req, res) => {
  try {
    const { status, assignedTo } = req.body;
    let task = await Housekeeping.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Completed tasks cannot be modified' });
    }

    if (status) task.status = status;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    
    task.updatedAt = Date.now();
    await task.save();

    // If task is completed, update room cleaning status
    if (status === 'Completed') {
      await Room.findByIdAndUpdate(task.room, { cleaningStatus: 'Clean' });
    } else if (status === 'In Progress') {
      await Room.findByIdAndUpdate(task.room, { cleaningStatus: 'In Progress' });
    }

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create housekeeping task
// @route   POST /api/housekeeping
// @access  Private/Admin/Receptionist
exports.createTask = async (req, res) => {
  try {
    const task = await Housekeeping.create(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
