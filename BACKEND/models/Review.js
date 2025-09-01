const mongoose = require("mongoose"),
	ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const User = require('./User').User;
const commonConfig = require("../config/common");
/**
* Review Schema
*/
var reviewKeywords = Object.keys(commonConfig.reviewKeywordsScores);

var ReviewSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true
	},
	business:{
		type: Schema.Types.ObjectId,
		ref: 'Business',
		required: true
	},
	location:{
		type: Schema.Types.ObjectId,
		ref: 'BusinessLocations',
		required: true
	},
	is_deleted: {
		type: Boolean,
		default: false
	},
	status: {
		type: Boolean,
		default: true
	},
	title:{
		type: String,
		required: function () {
			return !this.parent;
		}
	},
	details:{
		type: String,
		trim: true,
		default:''
	},
	ratings:{
		type: Number,
		// enum: [1, 2, 3, 4, 5],
		required: function () {
			return !this.parent;
		}
	},
	commit:{
		type: Number,
		enum: [1, 2, 3], //Yes/No/May be
		required: function () {
			return !this.parent;
		}
	},
	keywords:[{
		key:{
			type: String,
			enum: reviewKeywords
		},
		rate:{
			type: Number,
			enum: [1, 2, 3, 4, 5],
			required: function () {
				return !this.parent;
			}
		}
	}],
	comments:[{
		user: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			required: true
		},
		comment:{
			type: String,
			trim: true,
			default:''
		}, 
		parent: {
			type: Schema.Types.ObjectId,
			ref: 'Review'
		},
		is_flagged: {
			type: Boolean,
			default: false
		},
		flag_rsn:{
			type: String,
			enum:["Spam", "Offensive", "Other"]
		},
		flag_note:{
			type: String,
			trim: true,
			required: function () {
				return this.flag_rsn == "Other";
			}
		},
		comment_flag: [{
			user_id: {
			  type: Schema.ObjectId,
			  ref: 'User',
			  required: false
			},
			created_at: {
			  type : Date, 
			  default: Date.now
			},
			flag_rsn:{
				type: String,
				enum:["Spam", "Offensive", "Other"],
				default:"Spam",
				required:false
			},
			flag_note:{
				type: String,
				trim: true,
				required: function () {
					return this.flag_rsn == "Other";
				}
			},
		  }],
		created: {
			type: Date,
			default: Date.now
		},
		updated: {
			type: Date,
			default: Date.now
		}
	}],
	is_flagged: {
		type: Boolean,
		default: false
	},
	flag_rsn:{
		type: String,
		enum:["Spam", "Offensive", "Other"]
	},
	flag_note:{
		type: String,
		trim: true,
		required: function () {
			return this.flag_rsn == "Other";
		}
	},
	review_like: [{
		user_id: {
		  type: Schema.ObjectId,
		  ref: 'User',
		  required: false
		},
		created_at: {
		  type : Date, 
		  default: Date.now
		}
	  }],
	  review_flag: [{
		user_id: {
		  type: Schema.ObjectId,
		  ref: 'User',
		  required: false
		},
		created_at: {
		  type : Date, 
		  default: Date.now
		},
		flag_rsn:{
			type: String,
			enum:["Spam", "Offensive", "Other"],
			default:"Spam"
		},
		flag_note:{
			type: String,
			trim: true,
			required: function () {
				return this.flag_rsn == "Other";
			}
		},
	  }],
	  total_like: {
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

var RequestSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		required: true
	},
	business:{
		type: Schema.Types.ObjectId,
		ref: 'Business',
		required: true
	},
	is_deleted: {
		type: Boolean,
		default: false
	},
	status: {
		type: Boolean,
		default: true
	},
	sub: { //subject
		type: String,
		trim: true, 
		required: true
	},
	message: {
		type: String,
		default: ""
	},
	recipient: {
		type: String,
		required: true
	},
	recipient_id: {
		type: Schema.Types.ObjectId,
		ref: 'User'
	},
	clicked: {
		type: Date,
	},
	joined: {
		type: Boolean,
		default: false
	},
	review: {
		type: Boolean,
		default: false
	},
	bounced: {
		type: Boolean,
		default: false
	},
	reminder: {
		type: Date,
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

module.exports.ReviewModel = mongoose.model('Review', ReviewSchema, 'reviews');
module.exports.RequestModel = mongoose.model('Request', RequestSchema, 'requests');
