import { Link } from 'react-router-dom';
import { Store, Tag, TrendingDown } from 'lucide-react';

const CompareCard = ({ product, index, lowestPrice }) => {
  const originalPrice = product.price;
  const discount = product.discount;
  const effectivePrice = originalPrice * (1 - discount / 100);
  const isLowest = index === 0;
  const priceDiff = effectivePrice - lowestPrice;

  return (
    <div className={`bg-white rounded-lg shadow p-4 border-l-4 ${
      isLowest ? 'border-green-500 bg-green-50' : 'border-gray-300'
    }`}>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Shop Info */}
        <div className="flex-1">
          <h4 className="font-semibold text-lg flex items-center">
            <Store size={18} className="mr-2 text-primary" />
            {product.shop.shopName}
          </h4>
          <p className="text-sm text-gray-600">{product.shop.address}</p>
        </div>

        {/* Price Info */}
        <div className="text-right">
          {discount > 0 ? (
            <>
              <p className="text-gray-400 line-through text-sm">₹{originalPrice}</p>
              <p className="text-primary font-bold text-2xl">
                ₹{effectivePrice.toFixed(2)}
              </p>
              <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                {discount}% off
              </span>
            </>
          ) : (
            <p className="text-primary font-bold text-2xl">₹{originalPrice}</p>
          )}
        </div>

        {/* Comparison Info */}
        <div className="md:w-48 text-right">
          {isLowest ? (
            <span className="inline-flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              <TrendingDown size={16} className="mr-1" />
              Lowest Price
            </span>
          ) : (
            <span className="text-sm text-gray-600">
              ₹{priceDiff.toFixed(2)} more than lowest
            </span>
          )}
        </div>

        {/* Action */}
        <Link
          to={`/products/${product._id}`}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default CompareCard;