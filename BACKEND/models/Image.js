const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const User = require('./User').User;
/**
 * Image Schema
 */
 
var notesSchema = new Schema({ 
  user_id: {
    type: Schema.ObjectId,
    ref: 'User',
    required: false
  },
  description: {
    type:String,
    default:''
  },
    author: {
    type:String,
    default:''
  },
  notes_date: {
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

 
var storySchema = new Schema({
  story_id: {
    type:String,
    default:''
  },
  story_url: {
    type: String,
    default: ''
  }
},
{
  _v: false,
  _id: false,
  toJSON: {
      getters: true,
      virtuals: true
  },
  toObject: {
      getters: true,
      virtuals: true
  }
}); 
 
var expCommentSchema = new Schema({
  user_id: {
    type: Schema.ObjectId,
    ref: 'User',
    required: false
  },
  comment: {
    type:String,
    default:''
  },
  created_at: {
    type : Date, 
    default: Date.now()
  },
  liked_by: [{
    type: Schema.ObjectId,
    ref: 'User',
    required: false
  }],
  likes: {
    type: Number,
    default: 0
  },
  flagged_by: [{
    type: Schema.ObjectId,
    ref: 'User',
    required: false
  }],
  flags: {
    type: Number,
    default: 0
  }
},
{
  _v: false,
  toJSON: {
      getters: true,
      virtuals: true
  },
  toObject: {
      getters: true,
      virtuals: true
  }
}); 

var ImageSchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  seq: { type: Number, default: 0 },
  title:{
    type: String,
    trim: true,
    default:''
  },
  industry:{
    type: String,
    trim: true,
    default:''
  },
  category:{
    type: String,
    trim: true,
    default:''
  },
  description:{
    type: String,
    trim: true,
    default:''
  },
  link:{
    type: String,
    trim: true,
    default:''
  },
  tags:{
    type: String,
    trim: true,
    default:''
  },
  tags_external:{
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
  is_promotion:{
    type: Boolean, 
    default:false
  },
  is_banner:{
    type: Boolean, 
    default:false
  },
  is_gallery:{
    type: Boolean, 
    default:false
  },
  promotion_title:{
    type: String,
    trim: true,
    default:''
  },
  total_click:{
    type: Number,
    default:0
  },
  total_view:{
    type: Number,
    default:0
  },
  ads_seq:{
    type: Number,
    default:0
  },
  total_shares:{
    type: Number,
    default:0
  },
  total_saves:{
    type: Number,
    default:0
  },
  is_alert:{
    type: String,
    default:'N'
  },
  file_type:{
    type:String,
    default:''
  },
  file_size:{
    type:String,
    default:'0'
  },
  dimensions:{
    type:String,
    default:''
  },
  notes: notesSchema,
  // used_stories: storySchema,
  used_stories: [{
    story_id: {
      type:String,
      default:''
    },
    story_url: {
      type: String,
      default: ''
    }
  }],
  label_link:{
    type:String,
    default:''
  },
  ad_campaign_type:{
    type:String,
    default:''
  },
  author_id: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  author:{
    type:String,
    default:''
  },
  subject:{
    type:String,
    default:''
  },
  age:{
    type:String,
    default:''
  },
  comments:{
    type:String,
    trim: true,
    default:''
  },
  image_status:{
    type:String,
    default:'Staging'
  },
  image_mb_status:{
    type:String,
    default:'Public' //other status Private
  },
  image_type:{
    type:String,
    default:'Organic'
  },
  file_name:{
    type:String,
    default:''
  },
  exp_like: [{
    user_id: {
      type: Schema.ObjectId,
      ref: 'User',
      required: false
    },
    is_like: {
      type: Boolean,
      default: false
    },
    is_flag: {
      type: Boolean,
      default: false
    },
    created_at: {
      type : Date, 
      default: Date.now
    }
  }],
  total_like: {
    type: Number,
    default: 0
  },
  total_comment: {
    type: Number,
    default: 0
  },
  exp_comments:{
      type: [expCommentSchema]
  },
  main_image_id: {
    type: Schema.ObjectId,
    ref: 'Image',
    required: false
  },
  shares: [{
    mail: {
      type: Schema.ObjectId,
      ref: 'Mailing',
      required: true
    },
    email:{
      type: String,
      required: true
    },
    token:{
      type: String,
      required: true
    },
    exp_on: {
      type: Date,
      required: true
    },
    status: {
      type: Number,
      enum: [0, 1, 2, 3],
      default: 0
    },
    opened: {
      type: Date,
      required: false
    }
  }]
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

ImageSchema.post('save', function (doc, next) {
  mongoose.model('Image', ImageSchema).count({}, function (err, count) {
    if (err) {
      return err;
    }
    mongoose.model('Image', ImageSchema).findOneAndUpdate({_id: doc._id}, {$set:{seq: count}}, function (err, data) {
      next();
    });
  });
});
ImageSchema.path('title').validate(function (value) {
  if(value != ''){                                                  
    mongoose.model('Image', ImageSchema).findOne({ is_deleted:false , title: value }, 
    function (err, data) {      
      if(data) return false;   
      return true;                         
    }); 
  }else{
    return true;   
  }                                                           
},'This is already exist.');

ImageSchema.path('file_name').validate(function (value) {
  if(value != ''){                                                  
    mongoose.model('Image', ImageSchema).findOne({ is_deleted:false , file_name: value }, 
    function (err, data) {   
      if(err) throw err;   
      if(data) return false;   
      return true;                         
    }); 
  }else{
    return true;   
  }                                                           
},'This is already exist.');
 
expCommentSchema.virtual('exp_comment_time').get(function() { 
      return new Date(this.created_at).getTime();
});

expCommentSchema.virtual('showMoreText').get(function() { 
      return false;
});

ImageSchema.virtual('likeCount').get(function() {
  return (this.exp_like)?this.exp_like.length:0;
});

ImageSchema.virtual('commentCount').get(function() {
  return (this.exp_comments)?this.exp_comments.length:0;
});

ImageSchema.virtual('picture_thumb_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_375, this.picture);
  } else {
      return "";
  }
});

ImageSchema.virtual('picture_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.IMAGE_URL, this.picture);
  } else {
      return "";
  }
});

ImageSchema.virtual('picture_458_280_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_458,this.picture);
  } else {
      return "";
  }
});

ImageSchema.virtual('picture_800_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_800, this.picture);
  } else {
      return "";
  }
});

ImageSchema.virtual('picture_1500_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_1500, this.picture);
  } else {
      return "";
  }
});

ImageSchema.virtual('picture_125_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_125, this.picture);
  } else {
      return "";
  }
});



module.exports.Image = mongoose.model('Image', ImageSchema, 'images');
