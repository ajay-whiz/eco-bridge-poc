const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;



var CredentialsSchema = new Schema({
    staff_id: {
      type: Schema.ObjectId,
      ref: 'User'
    },
    education: [{
        field: {
            type: String,
            required: true
        },
        degree: {
            type: String,
            required: true
        },
        institute: {
            type: String,
            required: true
        },
        doa: {
            type: String,
            required: true
        }
    }],
    prof_aff: [{
        organisation: {
            type: String,
            required: true
        },
        affiliation: {
            type: String,
            required: true            
        },
        memb_since: {
            type: String,
            required: true
        }
    }],
    awards: [{
        title: {
            type: String,
            required: true
        },
        organisation: {
            type: String,
            required: true
        },
        doa: {
            type: String,
            required: true
        }
    }],
    bussiness: {
        type: Schema.ObjectId,
        ref: 'Business'
    },
    location: {
        type: Schema.ObjectId,
        ref: 'BusinessLocations'
    },
    is_deleted: {
      type: Boolean,
      default: false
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
  })
  module.exports.CredentialsModel = mongoose.model('Credentials', CredentialsSchema, 'credentials');