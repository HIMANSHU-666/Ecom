import { Link } from 'react-router-dom';
import { Store, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ShopVerse</span>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Your one-stop destination for quality products at unbeatable prices. Shop from thousands of sellers worldwide.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/products" className="hover:text-indigo-400 transition-colors">All Products</Link></li>
              <li><Link to="/cart" className="hover:text-indigo-400 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/orders" className="hover:text-indigo-400 transition-colors">My Orders</Link></li>
              <li><Link to="/wishlist" className="hover:text-indigo-400 transition-colors">Wishlist</Link></li>
            </ul>
          </div>

          {/* Seller */}
          <div>
            <h3 className="text-white font-semibold mb-4">Sell With Us</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="hover:text-indigo-400 transition-colors">Become a Seller</Link></li>
              <li><Link to="/seller" className="hover:text-indigo-400 transition-colors">Seller Dashboard</Link></li>
              <li><span className="text-gray-500">Seller Policies</span></li>
              <li><span className="text-gray-500">Seller Support</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-indigo-400" />
                support@shopverse.com
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-indigo-400" />
                +91 1800-123-4567
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-400" />
                Mumbai, India
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} ShopVerse. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
