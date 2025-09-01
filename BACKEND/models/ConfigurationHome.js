const mongoose = require("mongoose"),
    ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const MODALFUNC = require('./modelFunctions').functions;

var ConfigurationHomeSchema = new Schema({
    banner_text_line_1: {
        type: String
    },
    banner_text_line_2: {
        type: String
    },
    banner_text_line_3: {
        type: String
    },
    welcome_p1:{
        type:String
    },
    post_login_welcome_msg_1:{
        type:String
    },
    post_login_welcome_msg_2:{
        type:String
    },
    post_login_welcome_msg_heading:{
        type:String
    },
    welcome_p2: {
        type: String
    },
    service_h1: {
        type: String
    },
    service_p1: {
        type: String
    },
    service_h2: {
        type: String
    },
    service_p2: {
        type: String
    },
    service_h3: {
        type: String
    },
    service_p3: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now()
    },
    updatedAt: {
        type: Date,
        default: Date.now()
    },
    start_date: {
        type: Date 
    },
    end_date: {
        type: Date
     },
    maintenance_mode: {
        type: Boolean,
        default: false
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
var ConfigurationHome = mongoose.model('ConfigurationHome', ConfigurationHomeSchema);

//make this available to our users in Node applications
module.exports.ConfigurationHome = ConfigurationHome;