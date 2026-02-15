import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductSearch from './pages/ProductSearch';
import ProductDetails from './pages/ProductDetails';
import Compare from './pages/Compare';
import ShopDashboard from './pages/ShopDashboard';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            
            {/* Protected product routes */}
            <Route
              path="products"
              element={
                <ProtectedRoute>
                  <ProductSearch />
                </ProtectedRoute>
              }
            />
            // Inside Routes, after other routes:
            <Route
            path="/profile"
            element={
                <ProtectedRoute>
                <Profile />
                </ProtectedRoute>
            }
            />
            <Route
              path="products/:id"
              element={
                <ProtectedRoute>
                  <ProductDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="compare/:name"
              element={
                <ProtectedRoute>
                  <Compare />
                </ProtectedRoute>
              }
            />
            
            {/* Shop owner routes - also protected */}
            <Route
              path="shop/dashboard"
              element={
                <ProtectedRoute>
                  <ShopDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="shop/products/add"
              element={
                <ProtectedRoute>
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="shop/products/edit/:id"
              element={
                <ProtectedRoute>
                  <EditProduct />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;