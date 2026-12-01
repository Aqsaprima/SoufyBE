const Store = require("../models/Store");
const Account = require("../models/Account");

// ==========================
// 🏪 CREATE NEW STORE
// ==========================
exports.createStore = async (req, res) => {
  try {
    const { email, name, category } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find account by email
    const account = await Account.findOne({ email });
    if (!account) return res.status(404).json({ message: "Account not found" });

    // Check if this account already has a store
    const existingStore = await Store.findOne({ idAccount: account._id });
    if (existingStore) {
      return res
        .status(400)
        .json({ message: "This account already has a registered store" });
    }

    // Create the store
    const store = new Store({
      idAccount: account._id,
      name,
      category,
    });
    await store.save();

    // Update account hasStore to true
    account.hasStore = true;
    await account.save();

    res.status(201).json({
      message: "Store created successfully",
      storeId: store._id,
      store,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating store", error: err.message });
  }
};

// ==========================
// 🔍 GET STORES BY STATUS
// ==========================
exports.getStoresByStatus = async (req, res) => {
  try {
    const status = req.params.status || "waiting";
    const stores = await Store.find({ status }).populate("idAccount").exec();

    res.json(stores);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching stores", error: err.message });
  }
};

// ==========================
// 🔄 CHANGE STORE STATUS + UPDATE ACCOUNT ROLE
// ==========================
exports.updateStoreStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["waiting", "accepted", "rejected"];

    if (!validStatuses.includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const store = await Store.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!store) return res.status(404).json({ message: "Store not found" });

    if (status === "accepted") {
      await Account.findByIdAndUpdate(store.idAccount, { hasStore: true });
    }

    res.json({ message: "Store status updated successfully", store });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating store status", error: err.message });
  }
};

// ==========================
// 🗑️ DELETE STORE
// ==========================
exports.deleteStore = async (req, res) => {
  try {
    const store = await Store.findByIdAndDelete(req.params.id);
    if (!store) return res.status(404).json({ message: "Store not found" });

    res.json({ message: "Store deleted successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting store", error: err.message });
  }
};

// ==========================
// 📚 GET ALL STORES
// ==========================
exports.getAllStores = async (req, res) => {
  try {
    const stores = await Store.find()
      .populate("idAccount") // include account info
      .exec();

    res.json(stores);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching stores", error: err.message });
  }
};
