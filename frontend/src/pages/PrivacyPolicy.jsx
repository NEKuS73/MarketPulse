export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Privacy Policy</h1>

        <div className="space-y-6 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as your email address, username, and the questions you ask our AI assistant. We also collect data from your marketplace APIs to provide analytics</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">2. How We Use Your Information</h2>
            <p>We use the information we collect to operate, maintain, and improve our services, to communicate with you, and to personalize your experience with the AI assistant</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">3. Data Security</h2>
            <p>We implement appropriate technical and organizational measures to protect the security of your personal information, including hashing passwords and encrypting API tokens</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-2">4. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at support@marketpulse.com</p>
          </section>
        </div>
      </div>
    </div>
  );
}
