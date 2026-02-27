import { useState } from 'react';
import { Store, Truck, ChevronLeft, Loader2 } from 'lucide-react';
import BackButton from '../common/BackButton';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

interface LoginPageProps {
  role: 'store-manager' | 'delivery-partner';
  onBack: () => void;
  onLoginSuccess: () => void;
}

export default function LoginPage({ role, onBack, onLoginSuccess }: LoginPageProps) {
  const { login, loginStatus, identity } = useInternetIdentity();
  const [error, setError] = useState('');

  const isStoreManager = role === 'store-manager';
  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    setError('');
    try {
      await login();
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <div className="max-w-md mx-auto w-full px-4 py-8 flex-1 flex flex-col">
        <div className="mb-6">
          <BackButton />
        </div>

        <div className="flex-1 flex flex-col justify-center">
          {/* Icon */}
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 ${
            isStoreManager ? 'bg-saffron/10' : 'bg-deep-green/10'
          }`}>
            {isStoreManager ? (
              <Store className="w-8 h-8 text-saffron" />
            ) : (
              <Truck className="w-8 h-8 text-deep-green" />
            )}
          </div>

          <h1 className="text-2xl font-bold text-deep-green font-poppins text-center mb-2">
            {isStoreManager ? 'Store Manager Login' : 'Delivery Partner Login'}
          </h1>
          <p className="text-deep-green/60 text-sm text-center mb-8">
            {isStoreManager
              ? 'Sign in to manage your store, products, and orders'
              : 'Sign in to view and manage your deliveries'}
          </p>

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-card p-6 border border-deep-green/10">
            <p className="text-sm text-deep-green/70 mb-4 text-center">
              Use your Internet Identity to securely sign in
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 mb-4">
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className={`w-full flex items-center justify-center gap-2 font-semibold py-3 rounded-full transition-colors ${
                isStoreManager
                  ? 'bg-saffron hover:bg-saffron/90 text-white'
                  : 'bg-deep-green hover:bg-deep-green/90 text-cream'
              } disabled:opacity-60`}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in with Internet Identity'
              )}
            </button>
          </div>

          <button
            onClick={onBack}
            className="mt-4 flex items-center justify-center gap-1 text-sm text-deep-green/60 hover:text-deep-green transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to role selection
          </button>
        </div>
      </div>
    </div>
  );
}
