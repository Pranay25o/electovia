import { MapPin } from 'lucide-react';

const ShopCard = ({ shop }) => {
  return (
    <div className="bg-white rounded-lg shadow p-4 border">
      <h3 className="font-bold text-lg">{shop.shopName}</h3>
      <p className="text-gray-600 flex items-center mt-1">
        <MapPin size={16} className="mr-1" /> {shop.address}
      </p>
    </div>
  );
};

export default ShopCard;