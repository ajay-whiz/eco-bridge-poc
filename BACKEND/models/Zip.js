const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var ZipSchema = new Schema({
    country: {
        type: String,
        required: true,
    },
    state: {
        type: String,
        required: true,
    },
    st: {
        type: String,
        required: true,
    },
    // slug: { 
    //     type: String,
    //     required: true
    // },
    status: {
        type: Boolean,
        default: true
    },
    trending: {
        type: Boolean,
        default: false
    },
    city: {
        type: String,
        required: true
    },
    zip: {
        type: String,
        required: true
    },
    location: {
        type: {
            type: String, // Don't do `{ location: { type: String } }`
            enum: ['Point'], // 'location.type' must be 'Point'
            required: true
        },
        coordinates: {
            type: [Number],
            required: true
        }
    },
    area_land: Number,
    area_water: Number,
    population: Number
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
ZipSchema.index({ slug: 1})
ZipSchema.index({ zip: 1}, { unique: true })
ZipSchema.index({ city: 1})
ZipSchema.index({ location: '2dsphere'})

var Zips = mongoose.model('Zips', ZipSchema);

module.exports.Zips = Zips;