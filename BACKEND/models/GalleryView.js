const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
/**
 * GalleryViewSchema Schema
 */
var GalleryViewSchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  user_id: {
    type: Schema.ObjectId,
    ref: 'User',
    required: true
  },
  image_id: {
    type: Schema.ObjectId,
    ref: 'Image',
    required: true
  },
  plateform: {
    type: String, 
    default: ''
  },
  story_id: {
    type: String, 
    default: ''
  },
  page: {
    type: String, 
    default: ''
  },
  clicks: {
        type: Number, 
        default: 0
  },
  views: {
        type: Number,
        default: 0
  },
  shares: {
    type: Number,
    default: 0
  },
  saves: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  click_date: {
        type: String,
        default: ''
  },
  type: {
        type: String,
        default: 'image'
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

module.exports.GalleryView = mongoose.model('GalleryView', GalleryViewSchema, 'gallery_views');
