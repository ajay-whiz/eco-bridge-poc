const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var InsuranceCompanySchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    details: {
        type: String,
        required: false,
    },
    status: {
        type: Boolean,
        default: true
    },
    state: { //state code
        type: String,
        required: true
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

module.exports.InsuranceCompany = mongoose.model('InsuranceCompany', InsuranceCompanySchema);
