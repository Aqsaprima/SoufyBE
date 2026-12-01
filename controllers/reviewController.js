const Account = require("../models/Account");
const Product = require("../models/Product");
const Review = require("../models/Review");

// Helper to auto-generate idReview
async function generateReviewId() {
  const count = await Review.countDocuments();
  const newId = `REV${String(count + 1).padStart(3, "0")}`;
  return newId;
}

// ==========================
// ⭐ CREATE REVIEW
// ==========================
exports.createReview = async (req, res) => {
  try {
    const { idAccount, idProduct, comment, rating } = req.body;

    // Validate required fields
    if (!idAccount || !idProduct || !comment || !rating) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Validate account & product
    const account = await Account.findById(idAccount);
    if (!account) return res.status(404).json({ message: "Account not found" });

    const product = await Product.findById(idProduct);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Generate review ID
    const idReview = await generateReviewId();

    const review = new Review({
      idReview,
      idAccount,
      idProduct,
      comment,
      rating,
    });

    await review.save();

    res.status(201).json({
      message: "Review added successfully",
      review,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error creating review",
      error: err.message,
    });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find();

    res.status(200).json({
      message: "All reviews fetched successfully",
      reviews,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ==========================
// ⭐ GET REVIEWS BY PRODUCT
// ==========================
exports.getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({ idProduct: productId })
      .populate("idAccount", "name email") // return user info
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching reviews",
      error: err.message,
    });
  }
};

// ==========================
// ⭐ DELETE REVIEW
// ==========================
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findByIdAndDelete(id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    res.json({ message: "Review deleted successfully" });
  } catch (err) {
    res.status(500).json({
      message: "Error deleting review",
      error: err.message,
    });
  }
};
