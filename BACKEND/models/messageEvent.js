const mongoose = require("mongoose");
const { issueType } = require("../config/common");
const Schema = mongoose.Schema;

var MessagesEventsSchema = new Schema({

  complainText: {
    type: String,
    default: null
  },
  messageId: {
    type: Schema.Types.ObjectId,
    ref: 'MessagesThread',
    default: null
  },
  eventType: {
    type: String,
    default: null
  },
  reviewId: {
    type: Schema.Types.ObjectId,
    ref: 'Review',
    default: null
  },
  commentID: {
    type: Schema.Types.ObjectId,
    ref: 'Review.comments',
    default: null
  },
  receiverId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  issueType: {
    type: String,
    enum: issueType
  },
  dateAndTime: {
    type: Date,
    default: new Date()
  },
  status: {
    type: Number,
    default: 1 // 0.Deactive 1.Active
  },
},
  {
    timestamps: true,
    versionKey: false,
  }
);


module.exports.MessagesEvent = mongoose.model('messages_events', MessagesEventsSchema);
