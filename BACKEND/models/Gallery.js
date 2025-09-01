const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
/**
 * Gallery Schema
 * main_image_id is used for "image_id" so we can get original image.
 */
var GallerySchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  image_id: {
        type: Schema.ObjectId,
        ref: 'Image',
        required: true
  },
  main_image_id: {
    type: Schema.ObjectId,
    ref: 'Image',
    required: true
  },
  seq: { type: Number, default: 0 },
  title:{
    type: String,
    trim: true,
    default:''
  },
  tags:{
    type: String,
    trim: true,
    default:''
  },
  status: {
    type: Boolean,
    default: false
  },
  picture: {
    type: String,
    required: true,
    default: "noImage.png"
  },
  gallery_status:{
    type:String,
    default:'Staging'
  },
  order_no: {
    type: Number,
    default: 0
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

GallerySchema.virtual('picture_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.IMAGE_URL, this.picture);
  } else {
      return "";
  }
});

GallerySchema.virtual('picture_thumb_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_375, this.picture);
  } else {
      return "";
  }
});

GallerySchema.virtual('picture_1500_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_1500, this.picture);
  } else {
      return "";
  }
});

GallerySchema.virtual('picture_458_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_458, this.picture);
  } else {
      return "";
  }
});

GallerySchema.virtual('picture_800_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_800, this.picture);
  } else {
      return "";
  }
});

module.exports.Gallery = mongoose.model('Gallery', GallerySchema, 'galleries');
