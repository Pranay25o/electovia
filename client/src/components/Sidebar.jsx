import { X } from 'lucide-react';

const Sidebar = ({ isOpen, onClose, children }) => {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-lg z-50 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <button onClick={onClose} className="absolute top-4 right-4">
          <X size={24} />
        </button>
        <div className="p-6 pt-12">{children}</div>
      </div>
    </>
  );
};

export default Sidebar;