const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");

// CRUD
router.post("/", categoryController.createCategory);
router.delete("/:id", categoryController.deleteCategory);
router.get("/", categoryController.getAllCategories);

module.exports = router;
