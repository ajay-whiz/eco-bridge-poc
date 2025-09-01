const mongoose = require("mongoose"),
  ObjectId = mongoose.Types.ObjectId;
const Schema = mongoose.Schema;

var FeedbackSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Please enter User Id name"],
    },
    category: {
      type: String,
      required: [true, "Please enter Feedback name"],
    },
    page_url: {
      type: String,
    },
    description: {
      type: String,
      default: false,
    },
    images: [
      {
        type: String,
      },
    ],
    zira_url: {
      type: String,
      default:''
    },
    status: {
      type: String,
      default:"Pending", //Pening, WIP, Issue, Closed
      required: true,
    },
    priority: {
      type: String,
      default:"Low", //low, medium, high, ciritical
      required: false,
    },
  },
  {
    timestamps: {
      createdAt: "created",
      updatedAt: "updated",
    },
    toJSON: {
      getters: true,
      virtuals: true,
    },
    toObject: {
      getters: true,
      virtuals: true,
    },
  }
);

FeedbackSchema.virtual("image_urls").get(function () {
  if (
    this.images != undefined &&
    this.images.length > 0 &&
    this.images != null
  ) {
    return this.images.map((i) => urljoin(process.env.IMAGE_URL_LOCAL, i));
  } else {
    return "";
  }
});

module.exports = {
  FeedbackModel: mongoose.model("Feedback", FeedbackSchema),
};
