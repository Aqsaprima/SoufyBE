const mongoose = require("mongoose");
const Counter = require("./Counter");

const cartSchema = new mongoose.Schema(
  {
    idCart: {
      type: String,
      unique: true,
    },
    idProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    idAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

// Auto-generate idCart
cartSchema.pre("save", async function (next) {
  if (this.idCart) return next();
  try {
    const counter = await Counter.findOneAndUpdate(
      { id: "cart" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.idCart = `CRT${String(counter.seq).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Cart", cartSchema);
