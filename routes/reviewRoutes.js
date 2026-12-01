const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");

// Create review
router.post("/", reviewController.createReview);

// Get reviews for a product
router.get("/", reviewController.getAllReviews);
router.get("/product/:productId", reviewController.getReviewsByProduct);

// Delete review
router.delete("/:id", reviewController.deleteReview);

module.exports = router;
