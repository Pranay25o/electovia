import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ value, onChange }) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce onChange
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, 500); // 500ms debounce
    return () => clearTimeout(timer);
  }, [localValue, onChange, value]);

  return (
    <div className="flex w-full max-w-md">
      <input
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder="Search products..."
        className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary"
      />
      <div className="bg-primary text-white px-4 py-2 rounded-r-lg">
        <Search size={20} />
      </div>
    </div>
  );
};

export default SearchBar;