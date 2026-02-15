import Shop from '../models/Shop.js';
import Product from '../models/Product.js';

// @desc    Get shop profile for logged in shop owner
// @route   GET /api/shop/profile
// @access  Private/Shop
export const getShopProfile = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id }).populate(
      'owner',
      'name email'
    );
    if (shop) {
      res.json(shop);
    } else {
      res.status(404).json({ message: 'Shop not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update shop profile
// @route   PUT /api/shop/profile
// @access  Private/Shop
export const updateShopProfile = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const { shopName, address, location } = req.body;
    shop.shopName = shopName || shop.shopName;
    shop.address = address || shop.address;
    shop.location = location || shop.location;

    const updatedShop = await shop.save();
    res.json(updatedShop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all products of the logged in shop
// @route   GET /api/shop/products
// @access  Private/Shop
export const getShopProducts = async (req, res) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const products = await Product.find({ shop: shop._id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};