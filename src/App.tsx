import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import QuestionnaireForm from './components/QuestionnaireForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [currentView, setCurrentView] = useState<'questionnaire' | 'login' | 'dashboard'>('questionnaire');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      setIsLoggedIn(true);
      setCurrentView('dashboard');
    }
  }, []);

  const handleLogin = (token: string) => {
    setIsLoggedIn(true);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
    setCurrentView('questionnaire');
  };

  const showAdminLogin = () => {
    setCurrentView('login');
  };

  const backToQuestionnaire = () => {
    setCurrentView('questionnaire');
  };

  if (currentView === 'login') {
    return <AdminLogin onLogin={handleLogin} onBack={backToQuestionnaire} />;
  }

  if (currentView === 'dashboard' && isLoggedIn) {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  return (
    <div className="relative">
      <QuestionnaireForm />
      
      {/* Admin Login Button */}
      <button
        onClick={showAdminLogin}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
        title="Login Admin"
      >
        <Shield className="w-6 h-6" />
      </button>
    </div>
  );
}

export default App;