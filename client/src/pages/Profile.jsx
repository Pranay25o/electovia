import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { motion } from 'framer-motion';
import { User, MapPin, Mail, Save, Edit2 } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    location: null,
  });
  const [shopForm, setShopForm] = useState({
    shopName: '',
    address: '',
    location: null,
  });
  const [locationStatus, setLocationStatus] = useState('');

  useEffect(() => {
    fetchProfile();
    if (user?.role === 'shop') {
      fetchShopProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get('/users/profile');
      setProfile(data);
      setFormData({
        name: data.name,
        email: data.email,
        password: '',
        location: data.location || null,
      });
    } catch (error) {
      console.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchShopProfile = async () => {
    try {
      const { data } = await API.get('/shop/profile');
      setShop(data);
      setShopForm({
        shopName: data.shopName,
        address: data.address,
        location: data.location || null,
      });
    } catch (error) {
      console.error('Failed to fetch shop profile');
    }
  };

  const handleLocationCapture = (setter) => {
    if (navigator.geolocation) {
      setLocationStatus('Getting location...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            type: 'Point',
            coordinates: [position.coords.longitude, position.coords.latitude],
          };
          setter(loc);
          setLocationStatus('Location updated');
        },
        (error) => {
          setLocationStatus('Location permission denied');
        }
      );
    } else {
      setLocationStatus('Geolocation not supported');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
      };
      if (formData.password) updateData.password = formData.password;
      if (formData.location) updateData.location = formData.location;
      await API.put('/users/profile', updateData);
      alert('Profile updated successfully');
      setEditing(false);
      fetchProfile(); // refresh
    } catch (error) {
      alert('Update failed: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleShopUpdate = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        shopName: shopForm.shopName,
        address: shopForm.address,
      };
      if (shopForm.location) updateData.location = shopForm.location;
      await API.put('/shop/profile', updateData);
      alert('Shop profile updated successfully');
      fetchShopProfile();
    } catch (error) {
      alert('Update failed: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-8"
    >
      <h1 className="text-3xl font-bold mb-6 flex items-center">
        <User className="mr-2 text-primary" size={32} />
        My Profile
      </h1>

      {/* User Profile Card */}
      <div className="bg-gray-50 rounded-xl p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Personal Information</h2>
          <button
            onClick={() => setEditing(!editing)}
            className="text-primary hover:text-blue-700 flex items-center"
          >
            <Edit2 size={18} className="mr-1" />
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">New Password (leave blank to keep current)</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary"
                placeholder="Enter new password"
              />
            </div>
            {user?.role === 'customer' && (
              <div>
                <label className="block text-gray-700 mb-1">Location</label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleLocationCapture((loc) => setFormData({ ...formData, location: loc }))}
                    className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-teal-600 flex items-center"
                  >
                    <MapPin size={18} className="mr-1" />
                    Update Location
                  </button>
                  {formData.location && (
                    <span className="text-green-600 text-sm">✓ Location set</span>
                  )}
                </div>
                {locationStatus && <p className="text-sm text-gray-500 mt-1">{locationStatus}</p>}
              </div>
            )}
            <button
              type="submit"
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Save size={18} className="mr-1" />
              Save Changes
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <p><strong>Name:</strong> {profile?.name}</p>
            <p><strong>Email:</strong> {profile?.email}</p>
            {user?.role === 'customer' && profile?.location && (
              <p><strong>Location:</strong> Lat {profile.location.coordinates[1]}, Lng {profile.location.coordinates[0]}</p>
            )}
          </div>
        )}
      </div>

      {/* Shop Profile Section (only for shop owners) */}
      {user?.role === 'shop' && shop && (
        <div className="bg-gray-50 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Shop Information</h2>
          <form onSubmit={handleShopUpdate} className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-1">Shop Name</label>
              <input
                type="text"
                value={shopForm.shopName}
                onChange={(e) => setShopForm({ ...shopForm, shopName: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={shopForm.address}
                onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-1">Shop Location</label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleLocationCapture((loc) => setShopForm({ ...shopForm, location: loc }))}
                  className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-teal-600 flex items-center"
                >
                  <MapPin size={18} className="mr-1" />
                  Update Shop Location
                </button>
                {shopForm.location && (
                  <span className="text-green-600 text-sm">✓ Location set</span>
                )}
              </div>
              {locationStatus && <p className="text-sm text-gray-500 mt-1">{locationStatus}</p>}
            </div>
            <button
              type="submit"
              className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Save size={18} className="mr-1" />
              Update Shop
            </button>
          </form>
        </div>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={logout}
          className="text-red-600 hover:text-red-800 font-medium"
        >
          Logout
        </button>
      </div>
    </motion.div>
  );
};

export default Profile;