const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer();
const productController = require("../controllers/productController");

// CRUD
router.post("/", upload.single("picture"), productController.createProduct);
router.put("/:id", upload.single("picture"), productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

// GET
router.get("/random", productController.get8RandomProducts);
router.get("/store/:storeId", productController.getProductsByStoreId);
router.get("/:id", productController.getProductDetail);
router.get("/", productController.getAllProducts);

module.exports = router;
