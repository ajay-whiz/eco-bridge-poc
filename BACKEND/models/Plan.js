const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var PlanSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    is_default: {
        type: Boolean,
        default: false,
    },
    details: {
        type: String,
        required: true,
    },
    features: [{
        type: String,
        required: true,
    }],
    status: {
        type: Boolean,
        default: true
    },
    price: {
        type: Number,
        required: true
    },
    annualPrice: {
        type: Number,
        required: true
    },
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

var Plan = mongoose.model('Plans', PlanSchema);

module.exports.Plan = Plan;