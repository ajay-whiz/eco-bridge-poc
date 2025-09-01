const mongoose = require("mongoose");
const Schema = mongoose.Schema;

var ActivitiesSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    type: {
        type: Number,
        default: 0 // 0.Post 1.Comment 2.Like 3.Message
    },
    isDeleted: {
        type: Number,
        default: 0 // 0.Not deleted 1.Deleted
    },
    status: {
        type: Number,
        default: 0 // 0.Pending 1.Delivered
    },
    dateTime: {
        type: Date,
        default: new Date()
    }
});


let Activities = mongoose.model('Activities', ActivitiesSchema);

module.exports.Activities = Activities;