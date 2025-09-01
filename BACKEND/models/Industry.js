const mongoose = require("mongoose");
const Schema = mongoose.Schema;


var IndGrpConfigSchema = new Schema({
    title: {
        type: String
    },
    type: {
        type: Number,
        default: 1
    },
    status: {
        type: Number,
        default: 0
    },
    industries:[
        {
            status: Number,
            name: String    
        }
    ]


})

var IndConfigSchema = new Schema({
        name: {
            type: String
        },
        status: {
            type: Boolean,
            default: true
        },
        categories:[
            {
                name: String,
                status: Boolean
            }
        ]
    },
    {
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
// var CategConfigSchema = new Schema({
//     title: {
//         type: String
//     },
//     type: {
//         type: Number,
//         default: 3
//     },
//     status: {
//         type: Number,
//         default: 0
//     },
//     industry:{
//             status: Number,
//             name: String
//         }
// })
module.exports.IndGrpConfigSchema = mongoose.model('industry_groups',IndGrpConfigSchema );
module.exports.IndConfigModel = mongoose.model('industries',IndConfigSchema);
// module.exports.CategConfigSchema = mongoose.model('ProConfig3',CategConfigSchema , 'proConfig');