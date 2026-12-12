import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const linkClass = (path) =>
    `px-4 py-2 rounded-lg font-medium transition-colors ${
      location.pathname === path
        ? 'bg-blue-50 text-blue-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">

          <Link to="/" className="flex items-center gap-3">
            <img src="/logo-icon.png" alt="MarketPulse Logo" className="h-24 w-auto object-contain" />
            <span className="text-xl font-bold text-gray-900 tracking-tight">MarketPulse</span>
          </Link>

          <div className="hidden md:flex space-x-1">
            <Link to="/" className={linkClass('/')}>Home</Link>
            {user && <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>}
            {user && <Link to="/tools" className={linkClass('/tools')}>Tools</Link>}
            <Link to="/about" className={linkClass('/about')}>About Us</Link>
            {user && <Link to="/chat" className={linkClass('/chat')}>AI Assistant</Link>}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-2 hover:bg-gray-100 p-1.5 pr-3 rounded-full transition border border-transparent hover:border-gray-200"
                >
                  <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold uppercase">
                    {user.username.substring(0, 2)}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{user.username}</span>
                  <svg className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">

                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-bold text-gray-800 truncate">👤 {user.username}</p>
                      <p className="text-xs text-gray-500 mt-1">Role: <span className="font-semibold text-blue-600 capitalize">{user.role}</span></p>
                    </div>

                    <div className="py-1">
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition">
                          👑 Admin Panel
                        </Link>
                      )}
                      <Link to="/dashboard" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                        📊 Dashboard
                      </Link>
                      <Link to="/chat" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                        🤖 AI Assistant
                      </Link>
                      <Link to="/settings" onClick={() => setIsDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition">
                        ⚙️ Account Settings
                      </Link>
                    </div>

                    <div className="border-t border-gray-100 py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition font-medium"
                      >
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-gray-900 font-medium text-sm">Log in</Link>
                <Link to="/register" className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow-sm">
                  Sign up
                </Link>
              </>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
