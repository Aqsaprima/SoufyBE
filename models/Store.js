const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    idStore: {
      type: String,
      unique: true,
    },
    idAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true }, // ✅ changed from idCategory
    status: {
      type: String,
      enum: ["waiting", "accepted", "rejected"],
      default: "waiting",
    },
  },
  { timestamps: true }
);

// Auto-generate idStore
storeSchema.pre("save", async function (next) {
  if (this.idStore) return next();
  const Counter = require("./Counter");
  try {
    const counter = await Counter.findOneAndUpdate(
      { id: "store" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.idStore = `STR${String(counter.seq).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Store", storeSchema);
