export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Terms of Service</h1>

        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">1. Acceptance of Terms</h2>
            <p>By accessing or using MarketPulse, you agree to be bound by these Terms of Service and all applicable laws and regulations</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">2. Use License</h2>
            <p>We grant you a limited, non-exclusive, non-transferable license to use our AI analytics services for your internal business purposes</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">3. Limitations</h2>
            <p>You agree not to use the service to spam, abuse the AI limits, or attempt to reverse-engineer the underlying language models</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">4. Disclaimer</h2>
            <p>The materials on MarketPulse are provided on an 'as is' basis. MarketPulse makes no warranties, expressed or implied, regarding the accuracy of AI-generated financial advice</p>
          </section>
        </div>
      </div>
    </div>
  );
}
