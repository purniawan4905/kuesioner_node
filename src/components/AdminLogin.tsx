import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, Building2 as Hospital } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface AdminLoginProps {
  onLogin: (token: string) => void;
  onBack: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onBack }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/admin/login', formData);
      const { token } = response.data;
      localStorage.setItem('adminToken', token);
      onLogin(token);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Login gagal. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="p-8 text-center bg-gradient-to-r from-blue-600/80 to-indigo-700/80">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <Hospital className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Sistem Kuesioner</h2>
            <p className="text-blue-100 text-sm mt-1">RS Sebening Kasih</p>
          </div>

          {/* Form */}
          <div className="p-8">
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-100 border-l-4 border-red-500 p-4 mb-6 rounded-md"
              >
                <p className="text-red-700 text-sm">{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Username */}
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-3 py-3 bg-white/20 text-white placeholder-transparent border border-white/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none peer"
                  placeholder="Username"
                />
                <label className="absolute left-10 top-2 text-gray-300 text-sm transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base">
                  Username
                </label>
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-12 py-3 bg-white/20 text-white placeholder-transparent border border-white/30 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none peer"
                  placeholder="Password"
                />
                <label className="absolute left-10 top-2 text-gray-300 text-sm transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-300 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {/* Button */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: !isLoading ? 1.03 : 1 }}
                whileTap={{ scale: !isLoading ? 0.97 : 1 }}
                className={`w-full py-3 rounded-lg font-medium text-white shadow-lg transition-all duration-300 ${
                  isLoading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                    Memproses...
                  </div>
                ) : (
                  'Masuk Admin Panel'
                )}
              </motion.button>
            </form>

            {/* Back button */}
            <div className="mt-6 text-center">
              <button
                onClick={onBack}
                className="text-sm text-gray-300 hover:text-white transition-colors duration-200"
              >
                ← Kembali ke Kuesioner
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
