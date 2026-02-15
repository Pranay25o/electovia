import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../api/axios';
import { 
  ArrowLeft, 
  ShoppingBag, 
  MapPin, 
  Tag, 
  Navigation, 
  Store, 
  CheckCircle,
  Star,
  Truck,
  Shield
} from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [distance, setDistance] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();

    // Get user location for distance and directions
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(userLoc);
          setLocationError('');
        },
        (error) => {
          setLocationError('Unable to get your location. Please enable location services.');
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  }, [id]);

  // Calculate distance when product and user location are available
  useEffect(() => {
    if (product?.shop?.location?.coordinates && userLocation) {
      const [shopLng, shopLat] = product.shop.location.coordinates;
      const dist = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        shopLat,
        shopLng
      );
      setDistance(dist.toFixed(2));
    }
  }, [product, userLocation]);

  // Haversine formula to calculate distance in km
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

  const handleGetDirections = () => {
    if (!product || !product.shop || !product.shop.location) {
      alert('Shop location not available');
      return;
    }

    const [shopLng, shopLat] = product.shop.location.coordinates;

    if (userLocation) {
      // Open Google Maps directions
      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${shopLat},${shopLng}&travelmode=driving`;
      window.open(url, '_blank');
    } else {
      // If we don't have location yet, request it now
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const newUserLoc = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            setUserLocation(newUserLoc);
            const url = `https://www.google.com/maps/dir/?api=1&origin=${newUserLoc.lat},${newUserLoc.lng}&destination=${shopLat},${shopLng}&travelmode=driving`;
            window.open(url, '_blank');
          },
          (error) => {
            alert('Please allow location access to get directions.');
          }
        );
      } else {
        alert('Geolocation not supported.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Product not found.</p>
        <Link to="/products" className="inline-block mt-4 text-primary hover:underline">
          Back to Products
        </Link>
      </div>
    );
  }

  const discountedPrice = product.price * (1 - product.discount / 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto"
    >
      {/* Back button */}
      <Link to="/products" className="inline-flex items-center text-primary mb-6 hover:underline">
        <ArrowLeft size={20} className="mr-1" /> Back to Products
      </Link>

      {/* Main content */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="grid md:grid-cols-2 gap-8 p-6 md:p-8">
          {/* Left: Image Gallery */}
          <div className="space-y-4">
            <div className="relative h-96 rounded-xl overflow-hidden bg-gray-100">
              <img
                src={product.image}
                alt={product.productName}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              {product.discount > 0 && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-full text-lg font-bold shadow-lg">
                  {product.discount}% OFF
                </div>
              )}
            </div>
            {/* Thumbnail placeholders (optional) */}
          </div>

          {/* Right: Product Info */}
          <div className="space-y-6">
            {/* Title and category */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-secondary mb-2">
                {product.productName}
              </h1>
              <p className="text-primary font-medium text-lg">{product.category}</p>
            </div>

            {/* Rating placeholder (could be dynamic if added later) */}
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} size={20} className="text-yellow-400 fill-current" />
              ))}
              <span className="text-gray-600 ml-2">(4.5) • 120 reviews</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline space-x-3">
              {product.discount > 0 ? (
                <>
                  <span className="text-3xl font-bold text-primary">
                    ₹{discountedPrice.toFixed(2)}
                  </span>
                  <span className="text-xl text-gray-400 line-through">
                    ₹{product.price}
                  </span>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-semibold">
                    Save ₹{(product.price - discountedPrice).toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold text-primary">₹{product.price}</span>
              )}
            </div>

            {/* Features */}
            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center">
                <CheckCircle size={20} className="mr-2 text-primary" />
                Key Features
              </h3>
              <ul className="grid grid-cols-2 gap-2">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center text-gray-700">
                    <CheckCircle size={16} className="mr-2 text-accent" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Shop Info */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <div className="flex items-center">
                <Store size={20} className="text-primary mr-2" />
                <span className="font-semibold">{product.shop.shopName}</span>
              </div>
              <div className="flex items-start">
                <MapPin size={20} className="text-primary mr-2 flex-shrink-0 mt-1" />
                <span className="text-gray-700">{product.shop.address}</span>
              </div>
              {distance && (
                <div className="flex items-center text-accent font-medium">
                  <Truck size={20} className="mr-2" />
                  <span>{distance} km away from you</span>
                </div>
              )}
              {locationError && (
                <p className="text-sm text-red-500">{locationError}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link
                to={`/compare/${product.productName}`}
                className="flex-1 bg-accent text-white py-3 px-6 rounded-lg hover:bg-teal-600 transition flex items-center justify-center gap-2 font-medium"
              >
                <Tag size={20} />
                Compare Prices
              </Link>
              <button
                onClick={handleGetDirections}
                className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium"
              >
                <Navigation size={20} />
                Get Directions
              </button>
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="font-semibold text-lg mb-2">Description</h3>
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </div>

            {/* Additional trust badges */}
            
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductDetails;