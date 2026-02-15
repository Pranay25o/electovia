import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import BudgetFilter from '../components/BudgetFilter';
import { motion } from 'framer-motion';
import { Filter } from 'lucide-react';

const ProductSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [categories, setCategories] = useState([]);

  // Get query params
  const name = searchParams.get('name') || '';
  const budget = searchParams.get('budget') || '';
  const category = searchParams.get('category') || '';

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => console.log('Location permission denied')
      );
    }
  }, []);

  // Fetch products when filters or location change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let url = '/products?';
        if (category) url += `category=${encodeURIComponent(category)}&`;
        if (name) url += `name=${encodeURIComponent(name)}&`;
        if (budget) url += `budget=${budget}&`;
        if (userLocation) {
          url += `lat=${userLocation.lat}&lng=${userLocation.lng}`;
        }
        const { data } = await API.get(url);
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, name, budget, userLocation]);

  // Fetch categories for filter UI (once)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await API.get('/products'); // get all products (without location) to extract categories
        const uniqueCategories = [...new Set(data.map(p => p.category))];
        setCategories(uniqueCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const handleNameChange = useCallback((newName) => {
    const params = new URLSearchParams(searchParams);
    if (newName) {
      params.set('name', newName);
    } else {
      params.delete('name');
    }
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const handleBudgetChange = useCallback((newBudget) => {
    const params = new URLSearchParams(searchParams);
    if (newBudget) {
      params.set('budget', newBudget);
    } else {
      params.delete('budget');
    }
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    const params = new URLSearchParams(searchParams);
    if (newCategory) {
      params.set('category', newCategory);
    } else {
      params.delete('category');
    }
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h1 className="text-4xl font-bold mb-6">Find Products</h1>
      
      {/* Search and filter bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <SearchBar value={name} onChange={handleNameChange} />
        <BudgetFilter value={budget} onChange={handleBudgetChange} />
        
        {/* Category dropdown */}
        <select
          value={category}
          onChange={handleCategoryChange}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        
        {(name || budget || category) && (
          <button
            onClick={clearFilters}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
          <button
            onClick={clearFilters}
            className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition"
          >
            Clear Filters
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default ProductSearch;