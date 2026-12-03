const mongoose = require('mongoose');

const homeworkSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true,
    },
    subjectId: {
        type: String,
        required: true,
    },
    dueDate: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    }
})

const HomeworkSchema = mongoose.model('Homework', homeworkSchema);

module.exports = HomeworkSchema;