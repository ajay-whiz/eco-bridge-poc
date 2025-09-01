const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;
const MODALFUNC = require('./modelFunctions').functions;

var MenuSchema = new Schema({
    title: { //This is PROSPECTCODE
        type: String,
        required: true
    },
    slug: {
        type: String,
        unique: true,
        required: true
    },
    icon: {
        type: String,
        required: true
    },
    dashboard_title: {
        type: String,
        required: true
    },
    order: {
        type: Number,
        required: true,
        default: 1
    }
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
var Menu = mongoose.model('Menu', MenuSchema);

module.exports.Menu = Menu;