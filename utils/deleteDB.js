const User = require('../src/models/userModel')
const mongoose = require('mongoose')

require('dotenv').config();

mongoose.connect(process.env.DB_URI).then(() => {
    console.log('MongoDB connected successfully')
})

const result = User.deleteMany({}).then(() => {console.log('success')});