const mongoose = require('mongoose')

const emailDirectorySchema = new mongoose.Schema(
  {
    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    userId: {
      type: mongoose.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    emailAddresses: {
      type: [
        {
          type: String,
        }
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

module.exports.EmailDirectory = mongoose.model(
  'emailDirectory',
  emailDirectorySchema,
)
