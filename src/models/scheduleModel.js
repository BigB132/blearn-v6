const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
    },
    schedule: {
        type: Array,
        required: true,
    }
})

const ScheduleSchema = mongoose.model('Schedule', scheduleSchema);

module.exports = ScheduleSchema;