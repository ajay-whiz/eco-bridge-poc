const mongoose = require("mongoose");
const Schema = mongoose.Schema;

var UserPreferencesSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        unique: true
    },
    location: {
        _id: false,
        type: new Schema({
            city: {type: String, required: true},
            state: {type: String, required: true},
            zip: {type: String, required: true},
            remember: { type: Boolean, default: true}
        }),
        required: false
    },
    is_deleted: {
        type: Boolean,
        default: false
    },
    allow_message: {
        type: Boolean,
        default: false
    }
});

module.exports.UserPreferenceModel = mongoose.model('UserPreferences', UserPreferencesSchema, 'userpreferences');