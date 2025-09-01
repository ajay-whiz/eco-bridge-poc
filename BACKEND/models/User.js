const mongoose = require("mongoose"),
    mongoosePaginate = require('mongoose-paginate-v2'),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const { Zips } = require("./Zip");
const {Business} = require('./Business');
const { MessagesThread } = require("./Messages-thread");
/**
 * User Schema
 */
var UserSchema = new Schema({
  is_deleted: {
    type: Boolean,
    default: false
  },
  is_complete: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    default: false
  },
  email_verify:{
    type: Boolean,
    default:false
  },
  role:{
    type: String,
    required:true,
    trim: true,
    default:''
  },
  UID:{
    type: String,
    required:false,
  },
  author_category: {
		type: String,
		enum: Object.values(['staff', 'contributor']).concat([null])
	},
  password: {
    type: String
  },
  first_name: {
    type: String,
    trim: true,
    required: [true, 'Please enter first name'],
  },
  last_name: {
    type: String,
    trim: true,
    required: [true, 'Please enter last name'],
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    //required: [true, 'Please enter email'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  country_code:{
    type: String,
    required:[true, 'Please enter country code'],
  },
  country:{
    type: String,
    required:[false, 'Please select country name'],
  },
  state:{
    type: String,
    required:[false, 'Please select state name'],
  },
  state_code: {
		type: String,
		default: '',
	},
  city:{
    type: String,
    required:[false, 'Please enter city name'],
  },
  address:{
    type: String,
    required:[false, 'Please enter street address'],
  },
  address2:{
    type: String,
    required:[false, 'Please enter unit/building details'],
  },
  zip:{
    type: String,
    required:[false, 'Please enter zipcode'],
  },
  loc_share:{
    type: Boolean,
    default: false,
  },
  mobile:{
    type: String,
    required:[false, 'Please enter mobile no'],
    default:''
  },
  gender: {
    type: Number,
    default: 0
  },
  birth_date: {
    type: String,
    default: ""
  },
  reset_token:{
    type: String
  },
  reset_token_expire:{
    type:Date
  },
  rst_pswd_tkn:{
    type: String
  },
  rst_pswd_exp:{
    type:Date
  },
  picture: {
    type: String,
    required: true,
    default: "noImage.png"
  },
  cover_picture: {
    type: String,
    required: true,
    default: "noImage.png"
  },
  login_type: {
    type: String,
    required: true,
    default: "password" //social
  },
  social_type: {
    type: String,
  },
  social_id: {
    type: String,
  },
  created_by: {
    type: Schema.ObjectId,
    ref: 'User'
  },
  is_login: {
    type: Number,
    default: 0
  },
  login_token: {
    type: String,
    default: ""
  },
  wp_login: {
    type: Boolean,
    default: false
  },
  nodebb_login: {
    type: Boolean,
    default: false
  },
  ip_address: {
    type: String,
    default: ""
  },
  user_agent: {
    type: String,
    default: ""
  },
  age: {
    type: String,
    default: ""
  },
  about_me: {
    type: String,
    default: ""
  },
  occupation: {
    type: String,
    default: ""
  },
  blockedUsers: {
    type: Array,
    default: []
  },
  education: {
    type: String,
    default: ""
  },
  is_upload_dialog: {
    type: Number,
    default: 0
  },
  tech_knowledge: {
    type: String,
    enum: [1, 2, 3, 4, 5]
  },
  stay_home: {
    type: String
  },
  hobbies: {
    type: String,
    default: ""
  },
  username: {
    type: String,
    required: true
  },
  news_letter_opt_in: {
    type: Boolean,
    default: true
  },
  unReadNotifications: {
    type: [{ type: mongoose.Types.ObjectId, ref: MessagesThread }],
    default: []
  },
  allowReadNotifications: {
    type: Boolean,
    default: true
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

UserSchema.plugin(mongoosePaginate);

// UserSchema.pre('save', function(next) {
// 	var user = this;
// 	if (!user.isModified('password')) return next();
// 	bcrypt.genSalt(10, function(err, salt) {
// 		if (err) return next(err);
// 		bcrypt.hash(user.password, salt, function(err, hash) {
//       if (err) return next(err);
// 			user.password = hash;
// 			next();
// 		});
//   });
// });


UserSchema.pre('save', async function (next) {
  const user = this;

  // Password hashing logic
  if (user.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    } catch (err) {
      return next(err);
    }
  }

  // UID generation logic (only for new users)
  if (this.isNew && !this.UID) {
    try {
        const db = mongoose.connection.db; // Access raw MongoDB connection
        const isPro = ['pro-basic', 'pro-premium'].includes(this.role); // Check if the role is for pros
        const isOps = ['ops'].includes(this.role);

        let counterId = '';
        if(isOps){
          counterId = 'opsUID';
        }else{
          counterId = isPro ? 'proUID' : 'userUID'; // Determine counter ID based on role
        }


        const result = await db.collection('counters').findOneAndUpdate(
            { _id: counterId }, // Query by counter ID
            { $inc: { seq: 1 } }, // Increment sequence
            { returnDocument: 'after', upsert: true } // Ensure atomicity
        );

        let prefix = '';

        if(isOps){
          prefix = 'Ops-'
          this.UID = `${prefix}${result.value.seq.toString().padStart(5, '0')}`; // Add prefix and pad sequence to 5 digits
        }else{
          prefix = isPro ? 'P-' : 'U-'; // Determine prefix based on role
          this.UID = `${prefix}${result.value.seq.toString().padStart(10, '0')}`; // Add prefix and pad sequence to 10 digits
        }
        


        
    } catch (err) {
        return next(err); // Pass error to the next middleware
    }
}

  next();
});




UserSchema.virtual('picture_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.IMAGE_THUMB_URL, this.picture);
  } else {
      return "";
  }
});

UserSchema.virtual('cover_picture_url').get(function() {
  if (this.cover_picture !== undefined && this.cover_picture !== '' && this.cover_picture != null) {
    return urljoin(process.env.IMAGE_THUMB_URL, this.cover_picture);
  } else {
    return "";
  }
});

UserSchema.virtual('name').get(function() {
  return this.first_name +" "+ this.last_name;
});

UserSchema.path('email').validate(function (value) {
  mongoose.model('User', UserSchema).findOne({ is_deleted:false , email: value },
  function (err, user) {
    if(user) return false;
    return true;
  });
},'An account for the specified email address already exists.');

/*UserSchema.path('mobile').validate(function (value, respond) {
  mongoose.model('User', UserSchema).findOne({is_deleted:false, mobile: value },
  function (err, user) {
    if(user) respond(false);
    respond(true);
  });
},'An account for the specified contact number already exists.');*/

UserSchema.path('social_id').validate(function (value) {
  mongoose.model('User', UserSchema).findOne({is_deleted:false, social_id: value },
  function (err, user) {
    if(user) return false;
    return true;
  });
},'An account for the specified social id already exists.');

UserSchema.methods.comparePassword = function(candidatePassword, cb) {
  bcrypt.compare(candidatePassword, this.password, function(err, isMatch) {
    if (err) return cb(err);
      cb(null, isMatch);
    });
};

module.exports.User = mongoose.model('User', UserSchema, 'users');

/**
 * Provider Schema
 */
var ProviderSchema = new Schema({
  first_name: {
    type: String,
    trim: true,
  },
  last_name: {
    type: String,
    trim: true,
  },
  prefix: {
    type: String,
    default: ""
  },
  education: {
    type: String,
    default: ""
  },
  about_me: {
    type: String,
    default: ""
  },
  is_deleted: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    default: false
  },
  email_verify: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    required: true,
    trim: true,
    default: 'pro-basic'
  },
  UID:{
    type: String,
    required:false,
  },
  job_type: {
    type: String,
    enum: ['Owner', 'Employee']
  },
  job_title: {
    type: String
  },
  username: {
    type: String,
    required: true
  },
  password: {
    type: String
  },
  business: {
    type: Schema.ObjectId,
    ref: 'Business'
  },
  name: {
    type: String,
    trim: true,
    required: false
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    //required: [true, 'Please enter email'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  reset_token:{
    type: String
  },
  reset_token_expire:{
    type:Date
  },
  rst_pswd_tkn:{
    type: String
  },
  rst_pswd_exp:{
    type:Date
  },
  picture: {
    type: String,
    required: true,
    default: "noImage.png"
  },
  mobile:{
    type: String,
    required: false,
    default: ''
  },
  business_name: {
    type: String,
    required: false,
    default: ""
  },
  device_token:{
    type: String,
    required: false,
    default: ""
  },
  device_os:{
    type: String,
    required: true,
    default: "web"
  },
  login_type: {
    type: String,
    required: true,
    default: "password" //social
  },
  social_type: {
    type: String,
  },
  social_id: {
    type: String,
  },
  email_opt_in: {
    type: Boolean,
    default: true
  },
  unReadNotifications: {
    type: [{ type: mongoose.Types.ObjectId, ref: MessagesThread }],
    default: []
  },
  allowReadNotifications: {
    type: Boolean,
    default: true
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

ProviderSchema.pre('save', async function(next) {
	
  
  const user = this;

  // Password hashing logic
  if (user.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(user.password, salt);
    } catch (err) {
      return next(err);
    }
  }

  // UID generation logic (only for new users)
  if (this.isNew && !this.UID) {
    try {
        const db = mongoose.connection.db; // Access raw MongoDB connection
        const isPro = ['pro-basic', 'pro-premium'].includes(this.role); // Check if the role is for pros
        const counterId = isPro ? 'proUID' : 'userUID'; // Determine counter ID based on role

        const result = await db.collection('counters').findOneAndUpdate(
            { _id: counterId }, // Query by counter ID
            { $inc: { seq: 1 } }, // Increment sequence
            { returnDocument: 'after', upsert: true } // Ensure atomicity
        );

        const prefix = isPro ? 'P-' : 'U-'; // Determine prefix based on role
        this.UID = `${prefix}${result.value.seq.toString().padStart(10, '0')}`; // Add prefix and pad sequence to 10 digits
    } catch (err) {
        return next(err); // Pass error to the next middleware
    }
}

  next();


});

ProviderSchema.virtual('picture_url').get(function() {
  if (this.picture != undefined && this.picture != '' && this.picture != null) {
      return urljoin(process.env.IMAGE_THUMB_URL, this.picture);
  } else {
      return "";
  }
});

ProviderSchema.path('email').validate(function (value) {
  mongoose.model('Provider', ProviderSchema).findOne({ role: {$in: ['pro-basic', 'pro-premium']}, is_deleted: false, email: value },
  function (err, user) {
    if(user) return false;
    return true;
  });
},'An account for the specified email address already exists.');

ProviderSchema.path('mobile').validate(function (value) {
  mongoose.model('Provider', ProviderSchema).findOne({ role: {$in: ['pro-basic', 'pro-premium']}, is_deleted: false, mobile: value },
  function (err, user) {
    if(user) return false;
    return true;
  });
},'An account for the specified contact number already exists.');

ProviderSchema.path('social_id').validate(function (value) {
  mongoose.model('Provider', ProviderSchema).findOne({is_deleted:false, social_id: value },
  function (err, user) {
    if(user) return false;
    return true;
  });
},'An account for the specified social id already exists.');

ProviderSchema.methods.comparePassword = function(candidatePassword, cb) {
  bcrypt.compare(candidatePassword, this.password, function(err, isMatch) {
    if (err) return cb(err);
      cb(null, isMatch);
    });
};

module.exports.Provider = mongoose.model('Provider', ProviderSchema, 'users');

var StaffSchema = new Schema({
  prefix:{
    type: String,
    trim: true,
    required: [true, 'Please enter prefix name'],
  },
  first_name: {
    type: String,
    trim: true,
    required: [true, 'Please enter first name'],
  },
  last_name: {
    type: String,
    trim: true,
    required: [true, 'Please enter last name'],
  },
  role:{
    type: String,
    required:true,
    trim: true,
    default:'pro-staff'
  },
  is_deleted: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    default: true
  },
  picture: {
    type: String,
    required: false,
    default: "noImage.png"
  },
  location: {
    type: Schema.ObjectId,
    ref: 'BusinessLocations'
  },
  business: {
    type: Schema.ObjectId,
    ref: 'Business'
  },
  unReadNotifications: {
    type: [{ type: mongoose.Types.ObjectId, ref: MessagesThread }],
    default: []
  },
  allowReadNotifications: {
    type: Boolean,
    default: true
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
module.exports.Staff = mongoose.model('Staff', StaffSchema, 'users');
