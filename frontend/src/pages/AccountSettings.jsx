import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AccountSettings() {
  const { user } = useAuth();

  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(`${user?.username}@marketpulse.com`);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [plan, setPlan] = useState(() => {
    return localStorage.getItem('marketpulse_plan') || 'Pro';
  });

  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);

  //İPTAL ETMEK İÇİN
  const handleCancelPlan = () => {
    setPlan('Free');
    localStorage.setItem('marketpulse_plan', 'Free');
    setIsBillingModalOpen(false);
    setMessage({ type: 'success', text: 'Subscription cancelled. You are now on the Free plan.' });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  //UPGRADİNG İÇİN
  const handleUpgrade = () => {
    setPlan('Pro');
    localStorage.setItem('marketpulse_plan', 'Pro');
    setMessage({ type: 'success', text: 'Welcome back to Pro Plan! (Demo)' });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setMessage({ type: 'success', text: 'Profile information saved successfully! (Demo mode)' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setMessage({ type: 'success', text: 'Password changed successfully! (Demo mode)' });
    setOldPassword('');
    setNewPassword('');
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const isPro = plan === 'Pro';

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 relative">
      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Account Settings</h1>
          <p className="text-gray-500">Manage your profile, subscription, and security.</p>
        </div>

        {message.text && (
          <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <div className="space-y-8">

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
              <p className="text-sm text-gray-500 mt-1">Update your account's profile information.</p>
            </div>
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition bg-gray-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition bg-gray-50" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition shadow-sm">Save Changes</button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Subscription Plan</h2>
                <p className="text-sm text-gray-500 mt-1">
                  You are currently on the <span className="font-semibold text-gray-700">{plan}</span> Plan.
                </p>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                isPro ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
              }`}>
                {isPro ? 'PRO PLAN' : 'FREE PLAN'}
              </span>
            </div>
            <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <p className="font-semibold text-gray-800">{isPro ? '$25 / month' : '$0 / month'}</p>
                <p className="text-sm text-gray-500">
                  {isPro
                    ? 'Unlimited AI queries, advanced analytics, and priority support.'
                    : 'Basic analytics. Limited AI queries.'}
                </p>
              </div>
              {isPro ? (
                <button
                  onClick={() => setIsBillingModalOpen(true)}
                  className="text-blue-600 font-medium border border-blue-200 px-6 py-2 rounded-xl hover:bg-blue-50 transition"
                >
                  Manage Billing
                </button>
              ) : (
                <button
                  onClick={handleUpgrade}
                  className="bg-blue-600 text-white font-medium px-6 py-2 rounded-xl hover:bg-blue-700 transition shadow-sm"
                >
                  Upgrade to Pro
                </button>
              )}
            </div>
          </div>

          {/*GÜVENLİK*/}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Security</h2>
              <p className="text-sm text-gray-500 mt-1">Change your password to keep your account safe.</p>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <input type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition bg-gray-50" placeholder="••••••••" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition bg-gray-50" placeholder="••••••••" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="submit" className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-gray-800 transition shadow-sm">Update Password</button>
              </div>
            </form>
          </div>

        </div>
      </div>

      {isBillingModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
              <h3 className="text-xl font-bold">Billing Portal</h3>
              <p className="text-sm text-blue-200">Manage your subscription</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Current Plan</span>
                <span className="font-bold text-gray-900">{plan} {isPro ? '($25/mo)' : '(Free)'}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-gray-500 text-sm">Status</span>
                <span className={`font-bold flex items-center gap-1 ${isPro ? 'text-green-600' : 'text-gray-500'}`}>
                  <span className={`h-2 w-2 rounded-full ${isPro ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                  {isPro ? 'Active' : 'Cancelled'}
                </span>
              </div>
              {isPro && (
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <span className="text-gray-500 text-sm">Next Payment</span>
                  <span className="font-bold text-gray-900">Jan 11, 2027</span>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-xl text-xs text-gray-500 text-center mt-4">
                This is a demo billing portal. In a real application, this would redirect to Stripe Checkout.
              </div>
            </div>

            <div className="p-4 bg-gray-50 flex gap-3 border-t border-gray-100">
              <button
                onClick={() => setIsBillingModalOpen(false)}
                className="flex-1 bg-white border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-100 transition"
              >
                Close
              </button>
              {isPro && (
                <button
                  onClick={handleCancelPlan}
                  className="flex-1 bg-red-50 text-red-600 border border-red-200 py-2.5 rounded-xl font-medium hover:bg-red-100 transition"
                >
                  Cancel Plan
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
