const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
/**
 * Search Log Schema
 */
var SearchLogsSchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  search_str: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  industry: {
    _id:{
     type: String,
     required:false    
    },
    name: { 
      type:String,
      required:false  }
},
  business: {
    category: {
      _id: String,
      name: String
    },
    subcategory: {
      _id: String,
      name: String
    }
  },
  slug: {
    type: String,
    required: false
  },
  param: {
    type: String,
    required: false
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

/**
 * Pro Search Log Schema
 */
var ProSearchLogsSchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  search_str: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true
  },
  param: {
    type: String,
    required: false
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
module.exports.SearchLogs = mongoose.model('SearchLogs', SearchLogsSchema, 'search_logs');
module.exports.ProSearchLogsModel = mongoose.model('ProSearchLogs', ProSearchLogsSchema, 'prosearches');
