const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var JobSchema = new Schema({
    id: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        required: true,
    },
    data: {
        type: Object,
        required: false,
    },
    startedAt: {
        type: Date,
        required: false,
    },
    doneAt: {
        type: Date,
        required: false,
    },
    errOn: {
        type: Date,
        required: false,
    },
    status: {
        type: Number,
        enum: [0 /*New*/, 1 /*Processing*/, 2 /*Done*/, 3 /*Error*/],
        default: 0
    }
}, {
    timestamps: {
        createdAt: 'created',
        updatedAt: 'updated'
    },
    toJSON: {
        getters: true
    },
    toObject: {
        getters: true
    }
});

var Job = mongoose.model('Jobs', JobSchema);

module.exports.Job = Job;