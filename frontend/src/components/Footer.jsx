import { Link } from 'react-router-dom'; // <-- Импортируем Link

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center gap-4">

        <div className="flex items-center gap-2">
          <img src="/logo-icon.png" alt="Logo" className="h-6 w-6" />
          <span className="font-bold text-gray-800">MarketPulse</span>
        </div>

        <p className="text-sm text-gray-500">
          © 2026 MarketPulse Analytics. All rights reserved
        </p>

        <div className="flex gap-6 text-sm font-medium">
          <Link to="/privacy" className="text-gray-500 hover:text-blue-600 transition">Privacy Policy</Link>
          <Link to="/terms" className="text-gray-500 hover:text-blue-600 transition">Terms of Service</Link>
          <Link to="/contact" className="text-gray-500 hover:text-blue-600 transition">Contact Us</Link>
        </div>

      </div>
    </footer>
  );
}
