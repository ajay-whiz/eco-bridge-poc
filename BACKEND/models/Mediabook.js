const mongoose = require("mongoose"),
ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var MediabookSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Please enter Mediabook name'],
    },
    desc: {
        type: String,
        default: ""
    },
      notes: {
        type: String,
        default: ""
      },
    default: {
        type: Boolean,
        default: false
    },
    private: {
        type: Boolean,
        default: true
    },
    active: {
        type: Boolean,
        default: true
    },
    seq: {
        type: Number,
        default: 2 // 0 and 1 are reserved for default mediabooks
    },
    roles: [{
        type: String,
        default: "author"
    }],
    created_by: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cover: {
        type: String,
        required: false
    },
    cover_ref: {
        type: Schema.ObjectId,
        ref: 'Image'
    },
    sharing:[{
        _id: false,
        access: {
            type: Number,
            required: true,
            default:0
        }, //0:View 1: Edit
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    }],
    shares: [{
        _id: false,
        mail: {
            type: Schema.ObjectId,
            ref: 'Mailing',
            required: true,
        },
        email:{
            type: String,
            required: true,
        },
        isRegistered: {
            type: Number,
            enum: [0, 1],
            default: 0,
            required: true
        },
        token:{
            type: String,
            required: true
        },
        exp_on: {
            type: Date,
            required: true
        },
        status: {
            type: Number,
            enum: [0, 1, 2, 3],
            default: 0
        },
        opened: {
            type: Date,
            required: false
        },
        isvalidemail:{
            type: Boolean,
            default: true
        }
        
    }],
    social_sharing:[{
        _id: false,
        type:{
            type: String,
            enum: ["facebook", "twitter", "linkedin", "instagram"],
            required: true
        },
        status: {
            type: Number,
            enum: [0, 1],
            default: 0
        },
    }]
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
MediabookSchema.virtual('cover_thumb_url').get(function() {
    if (this.cover != undefined && this.cover != '' && this.cover != null) {
        return urljoin(process.env.AWS_IMAGE_URL_375, this.cover);
    }
    else {
        return "";
    }
});

MediabookSchema.virtual('cover_url').get(function() {
    if (this.cover != undefined && this.cover != '' && this.cover != null) {
        return urljoin(process.env.IMAGE_URL, this.cover);
    }
    else {
        return "";
    }
});


// MediabookItem Schema
var MediabookItemSchema = new Schema({
    content: {
        type: String,
        required: function() {
            return ['PRO', 'IMG', 'XP'].indexOf(this.type) == -1; //Not required for PRO, IMG and XP
        }
    },
    image_url: {
        type: String
    },
    notes: {
        type: String,
        default: "",
        maxlength: 500
    },
    active: {
        type: Boolean,
        default: true
    },
    type: {
        type: String,
        enum: ['IMG', 'XP', 'ST', "CON", 'PRO'], //0:Image, 1: XP, 2: Story, 3: Conversation and 4: Provider(Pro)
        default: 'IMG'
    },
    subject: {
        type: String,
        maxlength: 150
    },
    desc: {
        type: String,
        default: ""
    },
    uploaded: { //For Image upload only
        type: Boolean,
        default: false
    },
    seq: {
        type: Number,
        default: 1
    },
    created_by: {
        type: Schema.ObjectId,
        ref: 'User',
        required: true
    },
    shared_by: {
        type: Schema.ObjectId,
        ref: 'User'
    },
    mediabook: {
        type: Schema.Types.ObjectId,
        ref: 'Mediabook',
        required: true
    },
    sharing:[{
        _id: false,
        access: {
            type: Number,
            required:true,
            default:0
        }, //0:View 1: Edit
        user: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    }],
    ref_id: {
        type: String,
        required: [function() {
            return this.uploaded != true; //Not required for IMG Upload
        }, "Unique id of Image/XP/Story/Conversation Object is required"]
    },
    copy_ref: {
        type: String
    },
    link: {
        mediabook: {
            type: Schema.ObjectId,
            ref: 'Mediabook',
            required: false
        },
        name:{
            type: String,
            required: false
        },
        created_by:{
            type: Schema.ObjectId,
            ref: 'User'
        }
    },
    shares: [{
        _id: false,
        mail: {
            type: Schema.ObjectId,
            ref: 'Mailing',
            required: true
        },
        email:{
            type: String,
            required: true,
            unique:true
        },
        isRegistered: {
            type: Number,
            enum: [0, 1],
            default: 0,
            required: true
        },
        token:{
            type: String,
            required: true
        },
        exp_on: {
            type: Date,
            required: true
        },
        status: {
            type: Number,
            enum: [0, 1, 2, 3],
            default: 0
        },
        opened: {
            type: Date,
            required: false
        }
    }],
    social_sharing:[{
        type:{
            type: String,
            required: true
        },
        status: {
            type: Number,
            enum: [0, 1],
            default: 0
        },
    }]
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


module.exports = {
    MediabookModel: mongoose.model('Mediabook', MediabookSchema),
    MediabookItemModel: mongoose.model('MediabookItem', MediabookItemSchema)
}

