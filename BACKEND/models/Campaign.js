const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var CampaignSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Please enter Campaign name'],
    },
    status: {
        type: Number,
        enum: [0, 1, 2, 3, 4, 5],
        default: 0
    },
    prem: {
        type: Boolean,
        default: false
    },
    ctgry: {
        type: Number,
        enum: [1, 2, 3, 4],
        default: 4
    },
    clks: {
        type: Number,
        required: true
    },
    views: {
        type: Number,
        required: true
    },
    roles: [{
        type: String,
        default: "author"
    }],
    created_by: { 
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    business: { 
        type: Schema.Types.ObjectId,
        ref: 'Business',
        required: false
    },
    st_dt: {
        type: Date,
        required: true
    },
    end_dt: {
        type: Date,
        required: true
    },
    targets: {
        age_range: {
            type: String,
            required: false
        },
        gender: {
            type: Number,
            enum: [0, 1, 2, 3],
            required: false
        },
        zips: [{
            type: String,
            required: false
        }]
    },
    contents: [{
        content: {
            type: Schema.Types.ObjectId, 
            ref: 'Image'
        },
        url:{
            type: String,
            required: false
        },
        seq:{
            type: Number,
            required: false
        },
        added_on: {
            type: Date,
            default: Date.now
        }
    }],
    stats: {
        type: Schema.Types.ObjectId, 
        ref: 'CampaignStats'
    }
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
    }
});

var CampaignStatsSchema = new Schema({
    cmpn: {
        type: Schema.Types.ObjectId,
        ref: 'Campaign',
        required: true
    },
    status: {
        type: Number,
        enum: [0, 1, 2, 3, 4, 5],
        default: 0
    },
    clks: {
        type: Number,
        default: 0
    },
    views: {
        type: Number,
        default: 0
    },
    strt_on: {
        type: Date,
        default: Date.now
    },
    cmp_on: {
        type: Date,
        default: Date.now
    },
    last_act: {
        type: Date,
        default: Date.now
    },
    actvts: [{
        act:{
            type: String,
            enum: ['View', 'Click'],
            default: 'View'
        },
        image:{
            type: Schema.Types.ObjectId,
            ref: "Image"
        },
        user:{
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        vst_on: {
            type: Date,
            default: Date.now
        }
    }]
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
    }
});

CampaignSchema.virtual('picture_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.IMAGE_URL, this.picture);
  } else {
      return "";
  }
});

CampaignSchema.virtual('picture_thumb_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_375, this.picture);
  } else {
      return "";
  }
});

CampaignSchema.virtual('picture_1500_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_1500, this.picture);
  } else {
      return "";
  }
});

CampaignSchema.virtual('picture_458_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_458, this.picture);
  } else {
      return "";
  }
});

CampaignSchema.virtual('picture_800_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.AWS_IMAGE_URL_800, this.picture);
  } else {
      return "";
  }
});

module.exports = { 
    CampaignModel: mongoose.model('Campaign', CampaignSchema),
    CampaignStatsModel: mongoose.model('CampaignStats', CampaignStatsSchema)
} 
