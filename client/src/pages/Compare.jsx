import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import CompareCard from '../components/CompareCard';
import { ArrowLeft } from 'lucide-react';

const Compare = () => {
  const { name } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchComparison = async () => {
      try {
        const { data } = await API.get(`/products/compare/${encodeURIComponent(name)}`);
        
        // Calculate effective price after discount for sorting
        const productsWithEffectivePrice = data.map(product => ({
          ...product,
          effectivePrice: product.price * (1 - product.discount / 100)
        }));
        
        // Sort by effective price ascending
        productsWithEffectivePrice.sort((a, b) => a.effectivePrice - b.effectivePrice);
        
        setProducts(productsWithEffectivePrice);
      } catch (error) {
        console.error(error);
        setError('Failed to load comparison data.');
      } finally {
        setLoading(false);
      }
    };
    fetchComparison();
  }, [name]);

  if (loading) return <div className="text-center py-10">Loading comparison...</div>;
  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;

  return (
    <div>
      <Link to="/products" className="inline-flex items-center text-primary mb-4">
        <ArrowLeft size={20} className="mr-1" /> Back to Products
      </Link>
      <h1 className="text-3xl font-bold mb-6">Compare: {decodeURIComponent(name)}</h1>
      {products.length > 0 ? (
        <div className="space-y-4">
          {products.map((product, index) => (
            <CompareCard 
              key={product._id} 
              product={product} 
              index={index} 
              lowestPrice={products[0]?.effectivePrice}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No other shops selling this product.</p>
      )}
    </div>
  );
};

export default Compare;