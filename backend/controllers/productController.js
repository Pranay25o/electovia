import Product from '../models/Product.js';
import Shop from '../models/Shop.js';

// @desc    Get all products with optional filters
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
  try {
    const { category, name, budget, lat, lng, maxDistance = 10000 } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (name) filter.productName = { $regex: name, $options: 'i' };
    if (budget) filter.price = { $lte: Number(budget) };

    let products = [];

    if (lat && lng) {
      // Find nearby shops
      const shops = await Shop.find({
        location: {
          $near: {
            $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
            $maxDistance: Number(maxDistance),
          },
        },
      }).select('_id');

      const shopIds = shops.map((s) => s._id);
      filter.shop = { $in: shopIds };
    }

    products = await Product.find(filter)
      .populate('shop', 'shopName address location')
      .sort({ price: 1 });

    // Add distance if user location provided
    if (lat && lng) {
      products = products.map((p) => {
        const shopLoc = p.shop.location.coordinates;
        const distance = calculateDistance(
          Number(lat),
          Number(lng),
          shopLoc[1],
          shopLoc[0]
        );
        return { ...p.toObject(), distance: distance.toFixed(2) };
      });
    }

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper: Haversine formula to calculate distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'shop',
      'shopName address location'
    );
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a product (shop owner only)
// @route   POST /api/products
// @access  Private/Shop
export const createProduct = async (req, res) => {
  try {
    const { productName, category, description, features, price, discount, image } =
      req.body;

    // Get shop ID from authenticated owner
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found for this user' });
    }

    const product = await Product.create({
      productName,
      category,
      description,
      features,
      price,
      discount,
      image,
      shop: shop._id,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a product (shop owner only)
// @route   PUT /api/products/:id
// @access  Private/Shop
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if product belongs to shop owner
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop || product.shop.toString() !== shop._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a product (shop owner only)
// @route   DELETE /api/products/:id
// @access  Private/Shop
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop || product.shop.toString() !== shop._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get products for comparison (same product name across shops)
// @route   GET /api/products/compare/:name
// @access  Public
export const compareProducts = async (req, res) => {
  try {
    const { name } = req.params;
    const products = await Product.find({
      productName: { $regex: name, $options: 'i' },
    })
      .populate('shop', 'shopName address location')
      .sort({ price: 1 });

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};