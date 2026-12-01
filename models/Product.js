const mongoose = require("mongoose");
const Counter = require("./Counter");

const productSchema = new mongoose.Schema(
  {
    idProduct: {
      type: String,
      unique: true,
    },
    idStore: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
    },
    idCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    picture: { type: String },
    imageKitFileId: { type: String },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    desc: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// Auto-generate idProduct
productSchema.pre("save", async function (next) {
  if (this.idProduct) return next();

  try {
    const counter = await Counter.findOneAndUpdate(
      { id: "product" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.idProduct = `PRD${String(counter.seq).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Product", productSchema);
