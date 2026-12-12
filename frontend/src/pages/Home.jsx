import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">

      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-orange-50 pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">

          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
            Analyze Your Trendyol Sales <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-orange-500">
              With the Power of AI
            </span>
          </h1>

          <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Stop wasting hours in spreadsheets. MarketPulse automatically collects your data, analyzes it, and gives you actionable business recommendations in plain language
          </p>

          <div className="flex justify-center gap-4">
            <Link
              to="/chat"
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200"
            >
              Start Analyzing Now 🚀
            </Link>
            <Link
              to="/tools"
              className="bg-white text-gray-700 border-2 border-gray-200 px-8 py-4 rounded-xl font-bold text-lg hover:border-gray-300 hover:bg-gray-50 transition"
            >
              Explore Tools
            </Link>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            No credit card required. Works with Trendyol
          </p>
        </div>
      </div>

      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Why Sellers Choose MarketPulse</h2>
            <p className="text-gray-600 mt-2">Everything you need to scale your marketplace business</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="h-14 w-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-3xl mb-6">
                📊
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Real-time Analytics</h3>
              <p className="text-gray-600">
                Track your sales, returns, and stock levels instantly. Stop guessing what's happening in your store
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="h-14 w-14 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center text-3xl mb-6">
                🤖
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">AI-Powered Assistant</h3>
              <p className="text-gray-600">
                Ask questions in plain English, Russian, or Turkish. Our AI understands your data and answers instantly
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <div className="h-14 w-14 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-3xl mb-6">
                💡
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Recommendations</h3>
              <p className="text-gray-600">
                Know exactly what to restock, where you are losing money, and how to optimize your ad spend
              </p>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
