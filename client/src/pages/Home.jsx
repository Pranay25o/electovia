import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import { MapPin, TrendingUp } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Location permission denied');
        }
      );
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let url = '/products?';
        if (userLocation) {
          url += `lat=${userLocation.lat}&lng=${userLocation.lng}`;
        }
        const { data } = await API.get(url);
        setProducts(data.slice(0, 6)); // show first 6
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [userLocation]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-accent text-white py-20 rounded-3xl mb-12">
        <div className="container mx-auto px-4 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold mb-4"
          >
            Find the Best Electronics Near You
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl mb-8"
          >
            Compare prices from local shops and save big!
          </motion.p>
          <Link
            to="/products"
            className="bg-white text-primary px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition"
          >
            Start Shopping
          </Link>
        </div>
      </section>

      {/* Nearby Products */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold flex items-center">
            <MapPin className="mr-2 text-primary" /> Nearby Deals
          </h2>
          <Link to="/products" className="text-primary hover:underline">
            View All
          </Link>
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No products found nearby.</p>
        )}
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <TrendingUp className="text-primary mx-auto mb-4" size={40} />
          <h3 className="text-xl font-bold mb-2">Price Comparison</h3>
          <p className="text-gray-600">
            Compare prices across multiple shops and get the best deal.
          </p>
        </div>
        {/* Add more feature cards */}
      </section>
    </div>
  );
};

export default Home;