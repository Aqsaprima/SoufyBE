const mongoose = require("mongoose");
const Counter = require("./Counter");

const categorySchema = new mongoose.Schema(
  {
    idCategory: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.pre("save", async function (next) {
  if (this.idCategory) return next();

  try {
    const counter = await Counter.findOneAndUpdate(
      { id: "category" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.idCategory = `CAT${String(counter.seq).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Category", categorySchema);
