const mongoose = require("mongoose");
const Schema = mongoose.Schema;

var MessagesSchema = new Schema({
    roomId: {
        type: String
    },
    roomName: {
        type: String
    },
    userIds: {
        type: Array,
        default: []
    },
    status: {
        type: Number,
        default: 1 // 0.Deactive 1.Active
    },
    createdAt: {
        type: Date,
        default: new Date()
    },
    updatedAt: {
        type: Date,
        default: new Date()
    }
});


var Messages = mongoose.model('Messages', MessagesSchema);

module.exports.Messages = Messages;