import React, { useState, useEffect } from 'react';
import { LogOut, Bell, Settings, Heart } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
} from 'chart.js';
import axios from 'axios';
import { QuestionnaireResponse } from '../types';
import Sidebar from './Sidebar';
import Alert from './Alert';
import DataResponden from './DataResponden';
import KelolaResponden from './KelolaResponden';
import Laporan from './Laporan';
import { Bar, Pie } from 'react-chartjs-2';
import Swal from 'sweetalert2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [alert, setAlert] = useState({
    isVisible: false,
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    title: '',
    message: ''
  });

  const showAlert = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    setAlert({
      isVisible: true,
      type,
      title,
      message
    });
  };

  const hideAlert = () => {
    setAlert(prev => ({ ...prev, isVisible: false }));
  };

  const handleBackupDatabase = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/backup', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const backupData = JSON.stringify(response.data, null, 2);
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-database-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showAlert('success', 'Berhasil', 'Database berhasil di-backup');
    } catch (error) {
      showAlert('error', 'Error', 'Gagal melakukan backup database');
    }
  };

  const handleExportAllData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/export-all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const csvContent = [
        ['EXPORT SEMUA DATA KUESIONER'],
        ['RS Sehat Sejahtera'],
        ['Tanggal Export:', new Date().toLocaleDateString('id-ID')],
        [''],
        ['Nama', 'Umur', 'Jenis Kelamin', 'No Telepon', 'Alamat', 'Kepuasan', 'Kebersihan', 'Kecepatan', 'Keramahan', 'Fasilitas', 'Rata-rata', 'Saran/Kritik', 'Tanggal'],
        ...response.data.map((r: QuestionnaireResponse) => [
          `"${r.nama}"`, r.umur, r.jenisKelamin, r.noTelepon, `"${r.alamat}"`,
          r.kepuasanPelayanan, r.kebersihanRumahSakit, r.kecepatenPelayanan,
          r.keramahanStaf, r.fasilitasRumahSakit,
          ((r.kepuasanPelayanan + r.kebersihanRumahSakit + r.kecepatenPelayanan + r.keramahanStaf + r.fasilitasRumahSakit) / 5).toFixed(1),
          `"${r.saranKritik}"`, r.tanggalIsi
        ])
      ].map(row => Array.isArray(row) ? row.join(',') : row).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `export-semua-data-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showAlert('success', 'Berhasil', 'Semua data berhasil diekspor');
    } catch (error) {
      showAlert('error', 'Error', 'Gagal mengekspor semua data');
    }
  };

  const handleResetNotifications = async () => {
    if (!window.confirm('Apakah Anda yakin ingin mereset semua notifikasi?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      await axios.put('/api/admin/notifications/read', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setNotifications([]);
      showAlert('success', 'Berhasil', 'Semua notifikasi berhasil direset');
    } catch (error) {
      showAlert('error', 'Error', 'Gagal mereset notifikasi');
    }
  };
  useEffect(() => {
    fetchResponses();
    fetchNotifications();
  }, []);

  const fetchResponses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/responses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResponses(response.data);
    } catch (error) {
      console.error('Error fetching responses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const totalResponses = responses.length;
  const averageRating = totalResponses > 0 
    ? (responses.reduce((sum, r) => 
        sum + r.kepuasanPelayanan + r.kebersihanRumahSakit + r.kecepatenPelayanan + r.keramahanStaf + r.fasilitasRumahSakit, 0
      ) / (totalResponses * 5)).toFixed(1)
    : '0';

  const genderDistribution = {
    labels: ['Laki-laki', 'Perempuan'],
    datasets: [{
      data: [
        responses.filter(r => r.jenisKelamin === 'Laki-laki').length,
        responses.filter(r => r.jenisKelamin === 'Perempuan').length
      ],
      backgroundColor: ['#3B82F6', '#EF4444'],
      borderWidth: 2,
    }]
  };

  const ratingData = {
    labels: ['Kepuasan Pelayanan', 'Kebersihan', 'Kecepatan', 'Keramahan', 'Fasilitas'],
    datasets: [{
      label: 'Rata-rata Rating',
      data: [
        totalResponses > 0 ? (responses.reduce((sum, r) => sum + r.kepuasanPelayanan, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (responses.reduce((sum, r) => sum + r.kebersihanRumahSakit, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (responses.reduce((sum, r) => sum + r.kecepatenPelayanan, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (responses.reduce((sum, r) => sum + r.keramahanStaf, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (responses.reduce((sum, r) => sum + r.fasilitasRumahSakit, 0) / totalResponses).toFixed(1) : 0,
      ],
      backgroundColor: 'rgba(34, 197, 94, 0.8)',
      borderColor: 'rgba(34, 197, 94, 1)',
      borderWidth: 1,
    }]
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
  Swal.fire({
    title: 'Konfirmasi Logout',
    text: 'Apakah Anda yakin ingin keluar dari sistem?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, Logout',
    cancelButtonText: 'Batal'
  }).then((result) => {
    if (result.isConfirmed) {
      onLogout();
      Swal.fire({
        icon: 'success',
        title: 'Berhasil Logout',
        text: 'Anda telah keluar dari sistem.',
        showConfirmButton: false,
        timer: 1500
      });
    }
  });
};

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1 ml-64">
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  {activeTab === 'overview' && 'Dashboard'}
                  {activeTab === 'responses' && 'Data Responden'}
                  {activeTab === 'manage' && 'Kelola Responden'}
                  {activeTab === 'reports' && 'Laporan'}
                  {activeTab === 'analytics' && 'Analitik'}
                </h1>
                <p className="text-sm text-gray-600">RS Sebening Kasih</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Bell className="w-5 h-5" />
                    {notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {notifications.length}
                      </span>
                    )}
                  </button>
                  
                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
                      <div className="p-4 border-b">
                        <h3 className="font-medium text-gray-900">Notifikasi</h3>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map((notif, index) => (
                            <div key={index} className="p-4 border-b hover:bg-gray-50">
                              <p className="text-sm text-gray-800">{notif.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 text-center text-gray-500">
                            Tidak ada notifikasi baru
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => setActiveTab('settings')}
                  className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Pengaturan"
                >
                  <Settings className="w-5 h-5" />
                </button>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Total Responden</p>
                      <p className="text-2xl font-bold text-gray-900">{totalResponses}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Rata-rata Rating</p>
                      <p className="text-2xl font-bold text-gray-900">{averageRating}/5</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Kepuasan Tinggi</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {responses.filter(r => r.kepuasanPelayanan >= 4).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-600">Hari Ini</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {responses.filter(r => 
                          new Date(r.tanggalIsi).toDateString() === new Date().toDateString()
                        ).length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Rata-rata Penilaian</h3>
                  <Bar
                    data={ratingData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 5,
                        },
                      },
                    }}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Distribusi Jenis Kelamin</h3>
                  <Pie
                    data={genderDistribution}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'responses' && (
            <DataResponden onShowAlert={showAlert} />
          )}

          {activeTab === 'manage' && (
            <KelolaResponden onShowAlert={showAlert} />
          )}

          {activeTab === 'reports' && (
            <Laporan onShowAlert={showAlert} />
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Rata-rata Penilaian</h3>
                  <Bar
                    data={ratingData}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 5,
                        },
                      },
                    }}
                  />
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Distribusi Jenis Kelamin</h3>
                  <Pie
                    data={genderDistribution}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'top' as const,
                        },
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Pengaturan Sistem</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-800">Informasi Sistem</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Versi Sistem:</span>
                        <span className="font-medium">1.0.0</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Responden:</span>
                        <span className="font-medium">{totalResponses}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status Database:</span>
                        <span className="text-green-600 font-medium">Terhubung</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-800">Aksi Sistem</h4>
                    <div className="space-y-2">
                      <button className="w-full text-left px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors" onClick={handleBackupDatabase} >
                        Backup Database
                      </button>
                      <button className="w-full text-left px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors" onClick={handleExportAllData}>
                        Export Semua Data
                      </button>
                      <button className="w-full text-left px-4 py-2 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors" onClick={handleResetNotifications}>
                        Reset Notifikasi
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
        
        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 p-4 text-center">
          <div className="flex items-center justify-center mb-2">
            <Heart className="w-4 h-4 text-red-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">RS Sebening kasih - Admin Panel</span>
          </div>
          <p className="text-xs text-gray-500">
            Sistem Kuesioner Kepuasan Pasien v1.0.0
          </p>
        </footer>
      </div>

      <Alert
        type={alert.type}
        title={alert.title}
        message={alert.message}
        isVisible={alert.isVisible}
        onClose={hideAlert}
      />
    </div>
  );
};

export default AdminDashboard;