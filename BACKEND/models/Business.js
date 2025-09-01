const mongoose = require("mongoose"),
	ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const User = require('./User').User;
/**
* Business Schema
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
  
var BusinessSchema = new Schema({
	user: {
		type: Schema.Types.ObjectId,
		ref: 'User'
	},
	is_deleted: {
		type: Boolean,
		default: false
	},
	status: {
		type: Boolean,
		default: true
	},
	name: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessNames'
	},
	industry: {
		type: Schema.Types.ObjectId,
		ref: 'industries',
		default:ObjectId("6034a68d4fc8f86b0d13e0f3")
	},
	category: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessCategories'
	},
	subcategory: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessSubCategories'
	},
	types: [{
		type: Schema.Types.ObjectId,
		ref: 'BusinessTypes'
	}],
	office_type: {
		type: String,
		enum: Object.values(['physical', 'virtual', 'all']).concat([null]),
		default: 'all'
	},
	locations: [{
		_id: false,
		location: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessLocations'
		},
		is_default: {
			type: Boolean,
			default: false
		},
		status: {
			type: Boolean,
			default: true
		}
	}],
	plan: {
		type: Schema.Types.ObjectId,
		ref: 'Plans'
	},
	plan_history: [{
		_id: false,
		plan: {
			type: Schema.Types.ObjectId,
			ref: 'Plan'
		},
		changed_by: {
			type: Schema.Types.ObjectId,
			ref: "User"
		},
		updatedAt: {
			type: Date,
			default: Date.now
		}
	}],
	testimonials: [{
		testimonial: {
			type: String
		},
		provider: {
			type: String,
			default: ''
		},
		relationship: {
			type: String,
			default: 'Customer'
		},
		provided_at: {
			type: Date,
			default: Date.now
		},
		seq: {
			type: Number,
			default: 1
		},
	}],
	recognitions: [{
		org: {
			type: String
		},
		tagline: {
			type: String,
			default: ''
		},
		provided_at: {
			type: Date,
			default: Date.now
		},
		seq: {
			type: Number,
			default: 1
		},
	}],
	link: {
		type: String,
		trim: true,
		default: ''
	},
	tagline: {
		type: String,
		trim: true,
		default: ''
	},
	launch: {
		type: Date,
		default: ''
	},
	is_complete: {
		type: Boolean,
		default: false
	},
	is_published: {
		type: Boolean,
		default: false
	},
	is_paused: {
		type: Boolean,
		default: false
	},
	paused_at: {
		type: Date,
		default: null
	},
	paused_step: {
		type: String
	},
	allow_publish: {
		type: Boolean,
		default: true
	},
	ads_seq: {
		type: Number,
		default: 0
	},
	alert: {
		type: Boolean,
		default: true
	},
	alert_trigger: {
		type: String,
		default: 'Incomplete reg'
	},
	notes:notesSchema,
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

BusinessSchema.path('name').validate(function (value) {
	if (value != '') {
		mongoose.model('Business', BusinessSchema).findOne({ is_deleted: false, "name": value },
			function (err, data) {
				if (data) return false;
				return true;
			});
	}
	else {
		return true;
	}
}, 'Business with the same name already exists.');


BusinessSchema.virtual('picture_thumb_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.AWS_IMAGE_URL_375, this.picture);
	}
	else {
		return "";
	}
});

BusinessSchema.virtual('picture_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.IMAGE_URL, this.picture);
	} else {
		return "";
	}
});

BusinessSchema.virtual('picture_458_280_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.AWS_IMAGE_URL_458, this.picture);
	} else {
		return "";
	}
});

BusinessSchema.virtual('picture_800_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.AWS_IMAGE_URL_800, this.picture);
	} else {
		return "";
	}
});

BusinessSchema.virtual('picture_1500_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.AWS_IMAGE_URL_1500, this.picture);
	} else {
		return "";
	}
});

BusinessSchema.virtual('picture_125_url').get(function () {
	if (this.picture != undefined && this.picture != '' && this.picture != null) {
		return urljoin(process.env.AWS_IMAGE_URL_125, this.picture);
	} else {
		return "";
	}
});


var BusinessLocationSchema = new Schema({
	business: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessSchema'
	},
	status: {
		type: Boolean,
		default: true
	},
	is_default: {
		type: Boolean,
		default: false
	},
	is_deleted: {
		type: Boolean,
		default: false
	},
	is_published: {
		type: Boolean,
		default: false
	},
	zip: {
		type: String,
		default: '',
	},
	country: {
		type: String,
		default: '',
	},
	state: {
		type: String,
		default: '',
	},
	state_code: {
		type: String,
		default: '',
	},
	city: {
		type: String,
		default: '',
	},
	address: {
		type: String,
		default: '',
	},
	address2: {
		type: String,
		default: '',
	},
	hide_address: {
		type: Boolean,
		default: false
	},
	phone: {
		cnt_code: {
			type: String,
			default: ''
		},
		num: {
			type: String,
			default: ''
		}
	},
	license: {
		type: String,
		trim: true,
		default: ''
	},
	license_state: {
		type: String,
		trim: true,
		default: ''
	},
	description: {
		type: String,
		trim: true,
		default: ''
	},
	history: {
		type: String,
		trim: true,
		default: ''
	},
	certificates: {
		type: String,
		default: ''
	},
	diff_services: {
		type: String,
		trim: true,
		default: ''
	},
	about_services: { 
		type: String,
		require: true,
		trim: true
	},
	about_solutions: { 
		type: String,
		trim: true
	},
	services: [{
		_id: false,
		service: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessServices'
		},
		header: {
			type: Boolean,
			default: false
		},
		row: Number,
		col: Number
	}],
	conditions_treated: [{
		_id: false,
		solution: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessConditionsTreated'
		},
		header: {
			type: Boolean,
			default: false
		},
		row: Number,
		col: Number
	}],
	show_services_title: {
		type: Boolean,
		default: true
	},
	show_conditions_treated_title: {
		type: Boolean,
		default: true
	},
	zips: [{
		type: String,
		trim: true,
		default: ''
	}],
	price_range: {
		from: {
			type: String,
			trim: true,
			default: ''
		},
		to: {
			type: String,
			trim: true,
			default: ''
		},
		priceBasis: {
			type: String,
			enum: ['visit', 'treament', 'month', 'year'],
			default: 'visit'
		},
	},
	price_category: {
		type: String,
		trim: true
	},
	hours: {
		type: String,
		trim: true,
		default: ''
	},
	social_links: [{
		name: {
			type: String,
			trim: true,
			default: ''
		},
		link: {
			type: String,
			trim: true,
			default: ''
		},
		seq: {
			type: Number,
			default: 1
		},
	}],
	name: {
		type: String,
		require: true
	},
	csv_services: {
		type: String,
		require: false
	},
	csv_conditions: {
		type: String,
		require: false
	},
	csv_services_option: {
		type: String,
		require: false
	},
	csv_conditions_option: {
		type: String,
		require: false
	},
	ratings: {
		type: Number,
		default: 0
	},
	review_count: {
		type: Number,
		default: 0
	},
	created_by: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		require: true
	},
	gender: {
		type: String,
		enum: ['Male', 'Female', 'Other']
	},
	cust_gender: [{
		type: String,
		enum: ['All', 'Male', 'Female', 'Other'],
		default: ['All']
	}],
	provider_gender: [{
		type: String,
		enum: ['Male', 'Female', 'Other'],
		default: ['Male']
	}],
	age_groups: [{
		type: String,
		enum: ['INFANTS', 'CHILDREN', 'TEENS', 'YOUNG_ADULTS', 'ADULTS', 'MIDDLE_AGE', 'EARLY_ELDER', 'LATE_ELDER']
	}],
	languages: [{
		type: String,
		default: 'English'
	}],
	insurance_accepted: [{
		type: Schema.Types.ObjectId,
		ref: 'InsuranceCompany'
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

BusinessLocationSchema.path('license').validate(function (value) {
	if (value != '') {
		mongoose.model('BusinessLocations', BusinessLocationSchema).findOne({ is_deleted: false, "license": value },
			function (err, data) {
				if (err) throw err;
				if (data) return false;
				return true;
			});
	}
	else {
		return true;
	}
}, 'A business with the same license number already exists.');

var BusinessNameSchema = new Schema({
	status: {
		type: Boolean,
		default: true
	},
	name: {
		type: String,
		require: true,
		// unique: true
	},
	locations: [{
		address: String,
		address2: String,
		country: String,
		state: String,
		st: String,
		city: String,
		zip: String,
		used: {
			type: Boolean,
			default: false
		},
	}],
	created_by: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		require: true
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

var BusinessCategorySchema = new Schema({
		status: {
			type: Boolean,
			default: true
		},
		search_status: {
			type: Boolean,
			default: false
		},
		name: {
			type: String,
			require: true,
			unique: false
		},
		industry: {
			type: Schema.Types.ObjectId,
			ref: 'industries',
			default:ObjectId("67d3ab550c5fc2e892fd471f")
		},
		created_by: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			require: true
		},
		image_url: {
			type: String,
			require: false
		},
		description: {
			type: String,
			default: '',
			require: false
,		},
	tags: {
		type: String,
		default: '',
		require: false
	,		},
		seq_no: {
			type: Number,
			default: 0,
			require: false
		},
		display_on_find_pro: {
			type: Boolean,
			default: false,
			require: false
		},
		clicks: {
			type: Number,
			default: 0,
			require: false
		},
		visible_to_users: {
			type: Boolean,
			default: false,
			require: false
		},updated_name: {
			type: String,
			default: '',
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
	}
);

var BusinessSubCategorySchema = new Schema({
		status: {
			type: Boolean,
			default: true
		},
		search_status: {
			type: Boolean,
			default: false
		},
		name: {
			type: String,
			require: true
		},
		category: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessCategories',
		},
		description: {
			type: String,
			default: '',
			require: false
,		},
		created_by: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			require: true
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
	}
);

var ServiceSchema = new Schema({
	name: {
		type: String,
		require: true,
		// unique: true
	},
	category: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessCategories',
		default: null
	},
	subcategory: {
		type: Schema.Types.ObjectId,
		ref: 'BusinessSubCategories',
		default: null
	},
	tags: {
		type: String
	},
	status: {
		type: Boolean,
		default: true
	},
	search_status: {
		type: Boolean,
		default: false
	},
	commaValue: {
		type: Boolean,
		default: false
	},
	created_by: {
		type: Schema.Types.ObjectId,
		ref: 'User',
		require: true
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

var ConditionsTreatedSchema = new Schema({
		name: {
			type: String,
			require: true,
			// unique: true
		},
		category: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessCategories',
			default: null
		},
		subcategory: {
			type: Schema.Types.ObjectId,
			ref: 'BusinessSubCategories',
			default: null
		},
		tags: {
			type: String
		},
		status: {
			type: Boolean,
			default: true
		},
		search_status: {
			type: Boolean,
			default: false
		},
		commaValue: {
			type: Boolean,
			default: false
		},
		created_by: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			require: true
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
	}
);

var BusinessTypeSchema = new Schema({
	status: {
		type: Boolean,
		default: true
	},
	name: {
		type: String,
		require: true,
		unique: true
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

var ServiceGroupSchema = new Schema(
	{
		name: {
			type: String,
			require: true,
			unique: true
		},
		industry: {
			type: Schema.Types.ObjectId,
			ref: 'industries',
		},
		services: [{
			type: Schema.Types.ObjectId,
			ref: 'BusinessServices'
		}],
		status: {
			type: Boolean,
			default: true
		},
		created_by: {
			type: Schema.Types.ObjectId,
			ref: 'User',
			require: true
		},
		image_url: {
			type: String,
			require: false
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
	}
);

module.exports.BusinessModel = mongoose.model('Business', BusinessSchema, 'businesses');
module.exports.BusinessLocationsModel = mongoose.model('BusinessLocations', BusinessLocationSchema, 'businesslocations');
module.exports.BusinessNamesModel = mongoose.model('BusinessNames', BusinessNameSchema, 'businessnames');
module.exports.BusinessCategoriesModel = mongoose.model('BusinessCategories', BusinessCategorySchema, 'businesscategories');
module.exports.BusinessSubCategoriesModel = mongoose.model('BusinessSubCategories', BusinessSubCategorySchema, 'businesssubcategories');
module.exports.BusinessServicesModel = mongoose.model('BusinessServices', ServiceSchema, 'businessservices');
module.exports.BusinessConditionsTreatedModel = mongoose.model('BusinessConditionsTreated', ConditionsTreatedSchema, 'businessconditionstreated');
module.exports.BusinessTypesModel = mongoose.model('BusinessTypes', BusinessTypeSchema, 'businesstypes');
module.exports.BusinessServiceGroupsModel = mongoose.model('BusinessServiceGropus', ServiceGroupSchema, 'businessservicegroups');
