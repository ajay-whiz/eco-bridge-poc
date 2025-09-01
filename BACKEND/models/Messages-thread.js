const mongoose = require("mongoose");
const Schema = mongoose.Schema;
var users = {
    _id:{
        type: String
    },
    picture_url:{
        type: String
    },
    first_name:{
        type: String
    },
    licence:{
        type: String
    },
    occupation:{
        type: String
    },
    hobbies:{
        type: String
    },
    last_name:{
        type: String
    },
    name:{
        type: String
    },
    role:{
        type: String
    },
    business_name:{
        type: String
    },
    picture:{
        type: String
    },
    state:{
        type: String
    },
    country:{
        type: String
    },
    city:{
        type: String
    },
    zip:{
        type: String
    },
    socketId:{
        type: String,
        default: ""
    },
    onLine:{
        type: Boolean,
        default: false
    },
    isBlocked:{
        type: Boolean,
        default: false
    },
    username:{
        type: String
    }
}
var MessagesThreadSchema = new Schema({
    messageId: {
        type: Schema.Types.ObjectId,
        ref: 'Messages'
    },
    senderId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    receiverId:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    roomId: {
        type: String
    },
    message: {
        type: String
    },
    isDeleted: {
        type: Number,
        default: 0 // 0.Not deleted 1.Deleted
    },
    
    status: {
        type: Number,
        default: 0 // 0.Pending 1.Delivered 2.Read
    },
    sentTime: {
        type: Date,
        default: new Date()
    },
    readBy: {
        type: Array,
        default: []
    },
    users: [users],
    mediabook: {
        type: Schema.Types.ObjectId,
        ref: 'Mediabook'
    }
});


let MessagesThread = mongoose.model('MessagesThread', MessagesThreadSchema);

module.exports.MessagesThread = MessagesThread;