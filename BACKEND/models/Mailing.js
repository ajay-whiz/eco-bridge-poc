const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var MailingSchema = new Schema({
    sub: { //subject
        type: String,
        trim: true, 
        required: [true, 'Please provide mail subject'],
    },
    message: {
        type: String,
        default: ""
    },
    sender: { 
        type: Schema.ObjectId,
        ref: 'User',
        required: true
    },
    recps: [{ //recipients
        type: String,
        trim: true, 
        required: true
    }],
    type: { //email template name
        type: String,
        trim: true, 
        required: true
    },
    mediabook: {
        type: Schema.ObjectId,
        ref: 'Mediabook',
        required: false
    },
    image: {
        type: Schema.ObjectId,
        ref: 'Image',
        required: false
    },
    story: {
        type: String,
        required: false
    },
    cnvrsn: {
        type: String,
        required: false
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


exports.MailingModel =  mongoose.model('Mailing', MailingSchema);

