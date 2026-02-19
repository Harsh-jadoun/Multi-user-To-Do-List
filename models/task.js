const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)

const taskschema = new mongoose.Schema({
    userId : mongoose.Schema.Types.ObjectId,
    task : String
});

module.exports = mongoose.model("task",taskschema);