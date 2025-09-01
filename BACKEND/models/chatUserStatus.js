const mongoose = require("mongoose");
const Schema = mongoose.Schema;

var chatUserStatusSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    socketId:{
        type: String,
        default: null
    },
    isBlocked: {
        type: Number,
        default: 0 // 0. Unblock 1.Blocked
    },
    isOnline: {
        type: Number,
        default: 0 // 0: Not 1: online
    },
    dateTime: {
        type: Date,
        default: new Date()
    }
});

let ChatUserStatus = mongoose.model('ChatUserStatus', chatUserStatusSchema);

module.exports.ChatUserStatus = ChatUserStatus;