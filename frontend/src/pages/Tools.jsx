import { Link } from 'react-router-dom';

const tools = [
  {
    icon: '📊',
    title: 'Sales Analytics',
    desc: 'Track total revenue, average order value (AOV), and daily sales trends over time',
    color: 'bg-blue-50 text-blue-600'
  },
  {
    icon: '📦',
    title: 'Stock Management',
    desc: 'Find out which products are out of stock and need immediate restocking',
    color: 'bg-orange-50 text-orange-600'
  },
  {
    icon: '↩️',
    title: 'Returns & Cancellations',
    desc: 'Analyze return rates, cancellation reasons, and identify problematic products',
    color: 'bg-red-50 text-red-600'
  },
  {
    icon: '💳',
    title: 'Financial Insights',
    desc: 'Calculate net profit, track commissions, shipping costs, and ad spend',
    color: 'bg-green-50 text-green-600'
  }
];

export default function Tools() {
  return (
    <div className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Powerful Analytics Tools</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to understand your marketplace business. Just ask our AI assistant in plain language
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {tools.map((tool, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition duration-300 flex flex-col"
            >
              <div className={`h-16 w-16 ${tool.color} rounded-2xl flex items-center justify-center text-4xl mb-6`}>
                {tool.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">{tool.title}</h3>
              <p className="text-gray-600 leading-relaxed">{tool.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/chat"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg px-10 py-4 rounded-xl shadow-lg shadow-blue-200 transition duration-300 transform hover:scale-105"
          >
            Try these tools in AI Chat →
          </Link>
        </div>

      </div>
    </div>
  );
}
