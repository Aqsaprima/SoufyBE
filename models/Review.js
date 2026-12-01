const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    idReview: {
      type: String,
      required: true,
      unique: true,
    },
    idAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    idProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    comment: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    day: {
      type: Number,
      default: () => new Date().getDate(),
    },
    month: {
      type: String,
      default: () => new Date().toLocaleString("en-US", { month: "long" }),
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
