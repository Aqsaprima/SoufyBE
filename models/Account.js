const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Counter = require("./Counter");

const accountSchema = new mongoose.Schema(
  {
    idAccount: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    hasStore: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

accountSchema.pre("save", async function (next) {
  if (this.idAccount) return next();

  try {
    const counter = await Counter.findOneAndUpdate(
      { id: "account" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.idAccount = `ACC${String(counter.seq).padStart(3, "0")}`;
    next();
  } catch (err) {
    next(err);
  }
});

accountSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

accountSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("Account", accountSchema);
