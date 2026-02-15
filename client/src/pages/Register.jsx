import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { MapPin, CheckCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    shopName: '',
    address: '',
    location: null,
  });
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            location: {
              type: 'Point',
              coordinates: [position.coords.longitude, position.coords.latitude],
            },
          });
          alert('Location captured successfully');
        },
        (error) => {
          alert('Location permission denied. Please enable location services.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validate shop owner location
    if (formData.role === 'shop') {
      if (!formData.location || !formData.location.coordinates || formData.location.coordinates.length !== 2) {
        alert('Please set your shop location using the button above.');
        return;
      }
    }
    try {
      await register(formData);
    } catch (error) {
      alert('Registration failed: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg mt-10"
    >
      <h2 className="text-3xl font-bold text-center mb-6">Register</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 mb-2">Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="customer">Customer</option>
              <option value="shop">Shop Owner</option>
            </select>
          </div>

          {formData.role === 'shop' && (
            <>
              <div>
                <label className="block text-gray-700 mb-2">Shop Name</label>
                <input
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required={formData.role === 'shop'}
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Shop Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required={formData.role === 'shop'}
                />
              </div>
            </>
          )}

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleLocation}
              className={`flex items-center px-4 py-2 rounded-lg transition ${
                formData.location
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : formData.role === 'shop'
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-accent hover:bg-teal-600 text-white'
              }`}
            >
              <MapPin size={18} className="mr-2" />
              {formData.role === 'shop'
                ? formData.location
                  ? 'Location Set ✓'
                  : 'Set Shop Location (Required)'
                : 'Set My Location (Optional)'}
            </button>
            {formData.location && (
              <span className="ml-2 text-green-600">
                <CheckCircle size={18} className="inline" />
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={formData.role === 'shop' && !formData.location}
          className={`w-full py-2 rounded-lg transition mt-6 ${
            formData.role === 'shop' && !formData.location
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-primary hover:bg-blue-700 text-white'
          }`}
        >
          Register
        </button>
      </form>
      <p className="mt-4 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-primary hover:underline">
          Login
        </Link>
      </p>
    </motion.div>
  );
};

export default Register;