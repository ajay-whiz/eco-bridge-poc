const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var AddImageSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    pros: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    image: {
        type: Schema.Types.ObjectId,
        ref: 'Image'
    },
    story: {
        type: String,
        require:false
    },
    story_title: {
        type: String,
        require:false
    },
    slot: {
        type: Number,
        require:false
    },
    user_name: {
        type: String,
        required: false
    },
    ads_type:{
        type:String,
        required:false,
        default:"story"
    },
    pros_name: {
        type: String,
        required: false
    },
    zip_code: {
        type: String,
        required: false
    },
    views: {
        type: Number,
        required: false
    },
    clicks: {
        type: Number,
        required: false
    },
    created_at: {
        type: Date,
        default: Date.now()
    },






}, {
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
    },
    strict:false
});



// CampaignSchema.virtual('picture_url').get(function() {
//   if (this.picture != undefined && this.picture != '' && this.picture != null) {
//       return urljoin(process.env.IMAGE_URL, this.picture);
//   } else {
//       return "";
//   }
// });

// CampaignSchema.virtual('picture_thumb_url').get(function() {
//   if (this.picture != undefined && this.picture != '' && this.picture != null) {
//       return urljoin(process.env.AWS_IMAGE_URL_375, this.picture);
//   } else {
//       return "";
//   }
// });

// CampaignSchema.virtual('picture_1500_url').get(function() {
//   if (this.picture != undefined && this.picture != '' && this.picture != null) {
//       return urljoin(process.env.AWS_IMAGE_URL_1500, this.picture);
//   } else {
//       return "";
//   }
// });

// CampaignSchema.virtual('picture_458_url').get(function() {
//   if (this.picture != undefined && this.picture != '' && this.picture != null) {
//       return urljoin(process.env.AWS_IMAGE_URL_458, this.picture);
//   } else {
//       return "";
//   }
// });

// CampaignSchema.virtual('picture_800_url').get(function() {
//   if (this.picture != undefined && this.picture != '' && this.picture != null) {
//       return urljoin(process.env.AWS_IMAGE_URL_800, this.picture);
//   } else {
//       return "";
//   }
// });

module.exports = {
    AddimgeModel: mongoose.model('Adimage', AddImageSchema),
} 
