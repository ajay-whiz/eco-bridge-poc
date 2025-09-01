const mongoose = require("mongoose"),
	ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const User = require('./User').User;
const commonConfig = require("../config/common");
/**
* Review Schema
*/

var QuestionSchema = new Schema({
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
		default: false
	},
	question:{
		type: String,
		required: true
		
	},
	answer:{
		type: String,
        required:false,
		default:''
	},
	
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

 

module.exports.QuestionModel = mongoose.model('Question', QuestionSchema, 'questions');
 