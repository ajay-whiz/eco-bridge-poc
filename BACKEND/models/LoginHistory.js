const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
/**
 * LoginHistorySchema Schema
 */
var LoginHistorySchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  user_id: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  ip_address: {
      type: String,
      default: ''
  }
},
{
  timestamps: {
      createdAt: 'created',
      updatedAt: 'updated'
  },
  id: false,
  toJSON: {
      getters: true,
      virtuals: true
  },
  toObject: {
      getters: true,
      virtuals: true
  }
});


module.exports.LoginHistory = mongoose.model('LoginHistory', LoginHistorySchema, 'login_histories');
