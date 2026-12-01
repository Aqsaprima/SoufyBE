const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ==========================
// 🆕 CREATE CART
// ==========================
exports.createCart = async (req, res) => {
  try {
    const { idProduct, idAccount, quantity } = req.body;

    const product = await Product.findById(idProduct);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const cart = new Cart({
      idProduct,
      idAccount,
      quantity: quantity || 1,
    });

    await cart.save();
    res.status(201).json({ message: "Cart created successfully", cart });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating cart", error: err.message });
  }
};

// ==========================
// 🗑️ DELETE CART
// ==========================
exports.deleteCart = async (req, res) => {
  try {
    const deleted = await Cart.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Cart not found" });

    res.json({ message: "Cart deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting cart", error: err.message });
  }
};

// ==========================
// 📚 GET CARTS BY ACCOUNT ID
// ==========================
exports.getCartsByAccountId = async (req, res) => {
  try {
    const { accountId } = req.params;

    const carts = await Cart.find({ idAccount: accountId })
      .populate("idProduct")
      .exec();

    const totalPrice = carts.reduce((sum, cart) => {
      if (cart.idProduct && cart.idProduct.price) {
        return sum + cart.idProduct.price * cart.quantity;
      }
      return sum;
    }, 0);

    res.json({ carts, totalPrice });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching carts", error: err.message });
  }
};

// ==========================
// ✏️ UPDATE CART QUANTITY
// ==========================
exports.updateCartQuantity = async (req, res) => {
  try {
    const { idCart } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res
        .status(400)
        .json({ message: "Quantity must be greater than 0" });
    }

    const updatedCart = await Cart.findByIdAndUpdate(
      idCart,
      { quantity },
      { new: true }
    )
      .populate("idProduct")
      .populate("idAccount");

    if (!updatedCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    res.json({
      message: "Cart quantity updated successfully",
      cart: updatedCart,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error updating cart quantity",
      error: err.message,
    });
  }
};

// ==========================
// 📚 GET CARTS GROUPED BY ACCOUNT
// ==========================
exports.getAllCartsGroupedByAccount = async (req, res) => {
  try {
    const carts = await Cart.aggregate([
      {
        // Join account info
        $lookup: {
          from: "accounts",
          localField: "idAccount",
          foreignField: "_id",
          as: "account",
        },
      },
      {
        $unwind: "$account",
      },
      {
        // Join product info
        $lookup: {
          from: "products",
          localField: "idProduct",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: "$product",
      },
      {
        // Group by account
        $group: {
          _id: "$idAccount",
          accountName: { $first: "$account.name" },
          accountEmail: { $first: "$account.email" },
          cartItems: {
            $push: {
              cartId: "$_id",
              productId: "$product._id",
              productName: "$product.name",
              quantity: "$quantity",
              price: "$product.price",
            },
          },
          totalPrice: {
            $sum: { $multiply: ["$quantity", "$product.price"] },
          },
        },
      },
      {
        $project: {
          _id: 0,
          accountId: "$_id",
          accountName: 1,
          accountEmail: 1,
          cartItems: 1,
          totalPrice: 1,
        },
      },
    ]);

    res.status(200).json({
      message: "All carts grouped by account",
      data: carts,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
