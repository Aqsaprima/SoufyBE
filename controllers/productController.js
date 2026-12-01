const Product = require("../models/Product");
const Category = require("../models/Category");
const Store = require("../models/Store");
const imageKit = require("../utils/imageKit");
const Review = require("../models/Review");

// ==========================
// 🎯 CREATE PRODUCT WITH IMAGEKIT AND idStore
// ==========================
exports.createProduct = async (req, res) => {
  try {
    const { idCategory, idStore, name, price, stock, rating, desc } = req.body;

    const category = await Category.findById(idCategory);
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    const store = await Store.findById(idStore);
    if (!store) return res.status(404).json({ message: "Store not found" });

    let pictureUrl = null;

    if (req.file) {
      const uploadResponse = await imageKit.upload({
        file: req.file.buffer,
        fileName: req.file.originalname,
        folder: "/soufy",
      });

      pictureUrl = uploadResponse.url;
      fileId = uploadResponse.fileId; // ✅ store fileId
    }

    const product = new Product({
      idCategory,
      idStore,
      name,
      price,
      stock,
      rating,
      desc,
      picture: pictureUrl,
      imageKitFileId: fileId,
    });

    await product.save();
    res.status(201).json({ message: "Product created successfully", product });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating product", error: err.message });
  }
};

// ==========================
// ✏️ UPDATE PRODUCT WITH IMAGEKIT
// ==========================
exports.updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    if (updates.idCategory) {
      const category = await Category.findById(updates.idCategory);
      if (!category)
        return res.status(404).json({ message: "Category not found" });
    }
    if (updates.idStore) {
      const store = await Store.findById(updates.idStore);
      if (!store) return res.status(404).json({ message: "Store not found" });
    }

    if (req.file) {
      const uploadResponse = await imageKit.upload({
        file: req.file.buffer,
        fileName: req.file.originalname,
        folder: "/soufy",
      });

      updates.picture = uploadResponse.url;
      updates.imageKitFileId = uploadResponse.fileId;
    }

    const updated = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    if (!updated) return res.status(404).json({ message: "Product not found" });

    res.json({ message: "Product updated successfully", product: updated });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating product", error: err.message });
  }
};

// ==========================
// 🗑️ DELETE PRODUCT
// ==========================
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.imageKitFileId) {
      await imageKit.deleteFile(product.imageKitFileId);
    }

    await product.deleteOne();

    res.json({ message: "Product and image deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting product", error: err.message });
  }
};

// ==========================
// 🎲 GET 8 RANDOM PRODUCTS (with Store Name)
// ==========================
exports.get8RandomProducts = async (req, res) => {
  try {
    const count = await Product.countDocuments();
    const limit = Math.min(8, count);

    // if total products <= 8, return all with store name
    if (count <= 8) {
      const products = await Product.find()
        .limit(limit)
        .populate("idStore", "name"); // only bring 'name' from store
      return res.json(products);
    }

    const randomProducts = await Product.aggregate([
      { $sample: { size: 8 } },
      {
        $lookup: {
          from: "stores",
          localField: "idStore",
          foreignField: "_id",
          as: "store",
        },
      },
      { $unwind: "$store" },
      {
        $project: {
          _id: 1,
          idProduct: 1,
          name: 1,
          price: 1,
          picture: 1,
          stock: 1,
          rating: 1,
          desc: 1,
          idCategory: 1,
          idStore: 1,
          "store.name": 1, // include store name
        },
      },
    ]);

    res.json(randomProducts);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching random products",
      error: err.message,
    });
  }
};

// ==========================
// 🏬 GET PRODUCTS BY STORE ID
// ==========================
exports.getProductsByStoreId = async (req, res) => {
  try {
    const { storeId } = req.params;

    const store = await Store.findById(storeId);
    if (!store) return res.status(404).json({ message: "Store not found" });

    const products = await Product.find({ idStore: storeId })
      .populate("idCategory")
      .populate("idStore")
      .exec();

    res.json(products);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching products by store",
      error: err.message,
    });
  }
};

// ==========================
// 📦 GET PRODUCTS DETAIL
// ==========================
exports.getProductDetail = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("idStore");

    if (!product) return res.status(404).json({ message: "Product not found" });

    // Fetch reviews
    const reviews = await Review.find({ idProduct: req.params.id })
      .populate("idAccount", "name email")
      .sort({ createdAt: -1 });

    res.json({
      product,
      reviews,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching product detail",
      error: err.message,
    });
  }
};

// ==========================
// 📦 GET ALL PRODUCTS
// ==========================
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("idStore", "name") // optional: include store name
      .populate("idCategory", "name") // optional: include category name
      .sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      message: "All products fetched successfully",
      products,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error fetching products",
      error: err.message,
    });
  }
};
