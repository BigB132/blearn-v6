const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    //auth
    username: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    emailVerified: {
        type: Boolean,
        default: false,
    },
    emailToken: {
        type: Number,
    },

    //mainmodules
    schedule: {
        type: Array,
        default: [
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
            ["", "", ""],
        ]
    }
})

const User = mongoose.model('User', userSchema);

module.exports = User;