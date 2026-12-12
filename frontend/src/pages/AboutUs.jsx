export default function AboutUs() {
  return (
    <div className="min-h-screen bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-20">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-6">About MarketPulse</h1>
          <div className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed space-y-4">
            <p>
              We are a team of Software Engineering students from Istanbul Nişantaşı University.
              MarketPulse was built as our Graduation Project to solve a real problem:
            </p>
            <p className="font-medium text-gray-800">
              Making complex e-commerce analytics accessible to everyone through the power of AI
            </p>
          </div>
        </div>

        <div className="mb-24">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Meet the Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <div className="text-center p-6 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="h-24 w-24 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg">
                NK
              </div>
              <h3 className="text-xl font-bold text-gray-900">Nikita Kuznetsov</h3>
              <p className="text-blue-600 font-medium">Backend & AI</p>
              <p className="text-gray-500 text-sm mt-2">Go, ReAct Agent, LLM Integration, DevOps</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="h-24 w-24 bg-orange-500 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg">
                IE
              </div>
              <h3 className="text-xl font-bold text-gray-900">Ilias Evloev</h3>
              <p className="text-orange-600 font-medium">Database & Testing</p>
              <p className="text-gray-500 text-sm mt-2">PostgreSQL, Mock Server, QA</p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-gray-50 border border-gray-100">
              <div className="h-24 w-24 bg-green-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg">
                BY
              </div>
              <h3 className="text-xl font-bold text-gray-900">Burak Yıldızbaş</h3>
              <p className="text-green-600 font-medium">Frontend & UX/UI</p>
              <p className="text-gray-500 text-sm mt-2">React, Tailwind CSS, Data Visualization</p>
            </div>

          </div>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Powered By</h2>
          <div className="flex flex-wrap justify-center gap-4">
            <span className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl">Go (Golang)</span>
            <span className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl">React + Vite</span>
            <span className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl">PostgreSQL</span>
            <span className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl">NVIDIA Nemotron (LLM)</span>
            <span className="px-6 py-3 bg-gray-100 text-gray-700 font-semibold rounded-xl">Tailwind CSS</span>
          </div>
          <p className="mt-12 text-sm text-gray-400">
            Advisor: Dr. Sibel BORAN | İstanbul Nişantaşı University
          </p>
        </div>

      </div>
    </div>
  );
}
