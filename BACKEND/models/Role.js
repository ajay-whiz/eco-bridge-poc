const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const MODALFUNC = require('./modelFunctions').functions;

var Menu = require('./Menu').Menu;

var RoleSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Please enter role name'],
    },
    status: {
        type: Boolean,
        default: true
    },
    slug: { 
        type: String,
        required: [true, 'Please enter role slug'],
        unique: [true, 'Role slug must be unique'],
        match: [/^[a-z_]+$/, 'Role slug must be only in alphabets and lowercase.']
    },
    created_by: { 
        type: Schema.ObjectId,
        ref: 'User',
        required: true
    },
    permissions:[
        {
            _id    :false,
            delete : { type: Number,required:true, default:0 },
            update : { type: Number,required:true, default:0 },
            read   : { type: Number,required:true, default:0 },
            create : { type: Number,required:true, default:0 },
            access : { type: Number,required:true, default:0 },
            menu_id: { type: Schema.Types.ObjectId,ref: 'Menu'}
        }
    ],
}, {
    timestamps: {
        createdAt: 'created',
        updatedAt: 'updated'
    },
    id: false,
    toJSON: {
        getters: true
    },
    toObject: {
        getters: true
    }
});
RoleSchema.index({ slug: 1}, { unique: true })

var Role = mongoose.model('Role', RoleSchema);

module.exports.Role = Role;