const mongoose = require("mongoose");

const guestBookSchema = new mongoose.Schema(
  {
    idGuestBook: {
      type: String,
      required: true,
      unique: true,
    },
    idAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    day: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("GuestBook", guestBookSchema);
