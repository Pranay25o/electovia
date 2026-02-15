import { Link } from 'react-router-dom';
import { Store, MapPin, Eye, GitCompare } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
  const discountedPrice = product.price * (1 - product.discount / 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300"
    >
      {/* Image Container with Zoom Effect */}
      <div className="relative h-56 overflow-hidden group">
        <img
          src={product.image}
          alt={product.productName}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
            {product.discount}% OFF
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Product Name and Category */}
        <div className="mb-3">
          <h3 className="font-bold text-xl text-secondary mb-1 line-clamp-1">
            {product.productName}
          </h3>
          <p className="text-sm text-primary font-medium">{product.category}</p>
        </div>

        {/* Description (truncated) */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>

        {/* Price Section */}
        <div className="flex items-center justify-between mb-4">
          <div>
            {product.discount > 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-gray-400 line-through text-lg">
                  ₹{product.price}
                </span>
                <span className="text-primary font-bold text-2xl">
                  ₹{discountedPrice.toFixed(2)}
                </span>
              </div>
            ) : (
              <span className="text-primary font-bold text-2xl">
                ₹{product.price}
              </span>
            )}
          </div>
        </div>

        {/* Shop Info */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">
          <div className="flex items-center">
            <Store size={16} className="mr-1 text-primary" />
            <span className="font-medium">{product.shop.shopName}</span>
          </div>
          {product.distance && (
            <div className="flex items-center">
              <MapPin size={16} className="mr-1 text-accent" />
              <span>{product.distance} km</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Link
            to={`/products/${product._id}`}
            className="flex-1 bg-primary text-white py-2.5 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 text-sm font-medium"
          >
            <Eye size={18} />
            View Details
          </Link>
          <Link
            to={`/compare/${product.productName}`}
            className="flex-1 bg-accent text-white py-2.5 rounded-lg hover:bg-teal-600 transition flex items-center justify-center gap-2 text-sm font-medium"
          >
            <GitCompare size={18} />
            Compare
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;