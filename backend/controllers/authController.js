import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Shop from '../models/Shop.js';

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user (customer or shop owner)
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, location, shopName, address } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Prepare user data - only set location for customers with valid coordinates
    const userData = {
      name,
      email,
      password,
      role,
    };
    if (role === 'customer' && location && location.coordinates && location.coordinates.length === 2) {
      userData.location = location;
    }

    // Create user
    const user = await User.create(userData);

    // If role is shop, create shop profile with location validation
    if (role === 'shop') {
      // Validate shop location has coordinates
      if (!location || !location.coordinates || location.coordinates.length !== 2) {
        // Rollback user creation
        await User.findByIdAndDelete(user._id);
        return res.status(400).json({ message: 'Shop location with coordinates is required' });
      }
      await Shop.create({
        shopName,
        owner: user._id,
        address,
        location,
      });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};