import React from 'react';
import { 
  BarChart3, 
  Users, 
  Settings, 
  FileText, 
  Home,
  UserCheck,
  Database
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const menuItems = [
    { id: 'overview', label: 'Dashboard', icon: Home },
    { id: 'responses', label: 'Data Responden', icon: Database },
    { id: 'manage', label: 'Kelola Responden', icon: UserCheck },
    { id: 'reports', label: 'Laporan', icon: FileText },
    { id: 'analytics', label: 'Analitik', icon: BarChart3 },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="bg-white shadow-lg h-full w-64 fixed left-0 top-0 z-40">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div className="ml-3">
            <h2 className="text-lg font-bold text-gray-800">Sistem Kuesioner</h2>
            <p className="text-sm text-gray-600">RS Sebening Kasih</p>
          </div>
        </div>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center px-6 py-3 text-left transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-green-50 to-blue-50 border-r-4 border-blue-500 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon className={`w-5 h-5 mr-3 ${
                activeTab === item.id ? 'text-blue-600' : 'text-gray-500'
              }`} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-4">
          <div className="flex items-center">
            <Settings className="w-5 h-5 text-green-600 mr-2" />
            <span className="text-sm font-medium text-gray-700">Sistem Aktif</span>
          </div>
          <p className="text-xs text-gray-600 mt-1">Versi 1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;