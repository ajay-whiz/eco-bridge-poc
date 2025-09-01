const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var ConfigurationExploreFeatureSchema = new Schema({
  banner_text_line_1: {
    type: String
  },
  banner_text_line_2: {
    type: String
  },
  banner_text_line_3: {
    type: String
  },
  banner_image_url: {
    type: String
  },
  banner_image_url_2: {
    type: String
  },
  tabs: [
    {
      title: {type: String, default: null},
      content: {type: String, default: null}
    }
  ],
  facilities_topic1_title: {
    type: String
  },
  facilities_topic1_body: {
    type: String
  },
  facilities_topic1_img: {
    type: String
  },
  facilities_topic2_title: {
    type: String
  },
  facilities_topic2_body: {
    type: String
  },
  facilities_topic2_img: {
    type: String
  },
  facilities_topic3_title: {
    type: String
  },
  facilities_topic3_body: {
    type: String
  },
  facilities_topic3_img: {
    type: String
  },
  our_content_topic1_title: {
    type: String
  },
  our_content_topic1_body: {
    type: String
  },
  our_content_topic1_img: {
    type: String
  },
  our_content_topic2_title: {
    type: String
  },
  our_content_topic2_body: {
    type: String
  },
  our_content_topic2_img: {
    type: String
  },
  our_content_topic3_title: {
    type: String
  },
  our_content_topic3_body: {
    type: String
  },
  our_content_topic3_img: {
    type: String
  },
  our_content_topic4_title: {
    type: String
  },
  our_content_topic4_body: {
    type: String
  },
  our_content_topic4_img: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: {
    type: Date,
    default: Date.now()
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

// the schema is userless so far
// we need to create a model to use it
var ConfigurationExploreFeature = mongoose.model('ConfigurationExploreFeature', ConfigurationExploreFeatureSchema);

//make this available to our users in Node applications
module.exports.ConfigurationExploreFeature = ConfigurationExploreFeature;
