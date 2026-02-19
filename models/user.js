const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)

const userschema = new mongoose.Schema({
    name : String,
    email : String,
    password : String
});

module.exports = mongoose.model("User",userschema);