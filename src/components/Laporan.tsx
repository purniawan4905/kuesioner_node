import React, { useState, useEffect } from 'react';
import { 
  Download, 
  FileText, 
  Calendar, 
  TrendingUp, 
  Users, 
  Star,
  BarChart3,
  PieChart as PieChartIcon,
  Filter
} from 'lucide-react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import axios from 'axios';
import { QuestionnaireResponse } from '../types';

interface LaporanProps {
  onShowAlert: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const Laporan: React.FC<LaporanProps> = ({ onShowAlert }) => {
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [reportType, setReportType] = useState('summary');

  useEffect(() => {
    fetchResponses();
  }, []);

  const fetchResponses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/responses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResponses(response.data);
    } catch (error) {
      onShowAlert('error', 'Error', 'Gagal mengambil data untuk laporan');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    if (!dateRange.startDate || !dateRange.endDate) return responses;
    
    return responses.filter(response => {
      const responseDate = new Date(response.tanggalIsi);
      const startDate = new Date(dateRange.startDate);
      const endDate = new Date(dateRange.endDate);
      return responseDate >= startDate && responseDate <= endDate;
    });
  };

  const filteredData = getFilteredData();

  // Statistics calculations
  const totalResponses = filteredData.length;
  const averageRating = totalResponses > 0 
    ? (filteredData.reduce((sum, r) => 
        sum + r.kepuasanPelayanan + r.kebersihanRumahSakit + r.kecepatenPelayanan + r.keramahanStaf + r.fasilitasRumahSakit, 0
      ) / (totalResponses * 5)).toFixed(2)
    : '0';

  const satisfactionLevels = {
    sangat_puas: filteredData.filter(r => r.kepuasanPelayanan >= 5).length,
    puas: filteredData.filter(r => r.kepuasanPelayanan === 4).length,
    cukup: filteredData.filter(r => r.kepuasanPelayanan === 3).length,
    kurang: filteredData.filter(r => r.kepuasanPelayanan <= 2).length,
  };

  // Chart data
  const ratingComparisonData = {
    labels: ['Kepuasan Pelayanan', 'Kebersihan', 'Kecepatan', 'Keramahan', 'Fasilitas'],
    datasets: [{
      label: 'Rata-rata Rating',
      data: [
        totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kepuasanPelayanan, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kebersihanRumahSakit, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kecepatenPelayanan, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.keramahanStaf, 0) / totalResponses).toFixed(1) : 0,
        totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.fasilitasRumahSakit, 0) / totalResponses).toFixed(1) : 0,
      ],
      backgroundColor: [
        'rgba(34, 197, 94, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(245, 158, 11, 0.8)',
        'rgba(239, 68, 68, 0.8)',
      ],
      borderColor: [
        'rgba(34, 197, 94, 1)',
        'rgba(59, 130, 246, 1)',
        'rgba(168, 85, 247, 1)',
        'rgba(245, 158, 11, 1)',
        'rgba(239, 68, 68, 1)',
      ],
      borderWidth: 1,
    }]
  };

  const satisfactionDistribution = {
    labels: ['Sangat Puas (5)', 'Puas (4)', 'Cukup (3)', 'Kurang (≤2)'],
    datasets: [{
      data: [
        satisfactionLevels.sangat_puas,
        satisfactionLevels.puas,
        satisfactionLevels.cukup,
        satisfactionLevels.kurang
      ],
      backgroundColor: [
        '#10B981',
        '#3B82F6',
        '#F59E0B',
        '#EF4444'
      ],
      borderWidth: 2,
    }]
  };

  const genderDistribution = {
    labels: ['Laki-laki', 'Perempuan'],
    datasets: [{
      data: [
        filteredData.filter(r => r.jenisKelamin === 'Laki-laki').length,
        filteredData.filter(r => r.jenisKelamin === 'Perempuan').length
      ],
      backgroundColor: ['#3B82F6', '#EF4444'],
      borderWidth: 2,
    }]
  };

  const ageDistribution = {
    labels: ['<20', '20-30', '31-40', '41-50', '51-60', '>60'],
    datasets: [{
      label: 'Jumlah Responden',
      data: [
        filteredData.filter(r => r.umur < 20).length,
        filteredData.filter(r => r.umur >= 20 && r.umur <= 30).length,
        filteredData.filter(r => r.umur >= 31 && r.umur <= 40).length,
        filteredData.filter(r => r.umur >= 41 && r.umur <= 50).length,
        filteredData.filter(r => r.umur >= 51 && r.umur <= 60).length,
        filteredData.filter(r => r.umur > 60).length,
      ],
      backgroundColor: 'rgba(99, 102, 241, 0.8)',
      borderColor: 'rgba(99, 102, 241, 1)',
      borderWidth: 1,
    }]
  };

  // Monthly trend data
  const getMonthlyTrend = () => {
    const monthlyData: { [key: string]: number } = {};
    filteredData.forEach(response => {
      const month = response.tanggalIsi.substring(0, 7); // YYYY-MM
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    return {
      labels: sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        return `${monthNames[parseInt(monthNum) - 1]} ${year}`;
      }),
      datasets: [{
        label: 'Jumlah Responden',
        data: sortedMonths.map(month => monthlyData[month]),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
      }]
    };
  };

  const monthlyTrendData = getMonthlyTrend();

  const exportDetailedReport = () => {
    const csvContent = [
      ['LAPORAN KUESIONER KEPUASAN PASIEN'],
      ['RS Sehat Sejahtera'],
      [''],
      ['Periode:', `${dateRange.startDate || 'Semua'} - ${dateRange.endDate || 'Semua'}`],
      ['Tanggal Laporan:', new Date().toLocaleDateString('id-ID')],
      [''],
      ['RINGKASAN STATISTIK'],
      ['Total Responden:', totalResponses],
      ['Rata-rata Rating Keseluruhan:', averageRating],
      [''],
      ['DISTRIBUSI KEPUASAN'],
      ['Sangat Puas (5):', satisfactionLevels.sangat_puas],
      ['Puas (4):', satisfactionLevels.puas],
      ['Cukup (3):', satisfactionLevels.cukup],
      ['Kurang (≤2):', satisfactionLevels.kurang],
      [''],
      ['DETAIL DATA RESPONDEN'],
      ['Nama', 'Umur', 'Jenis Kelamin', 'No Telepon', 'Alamat', 'Kepuasan', 'Kebersihan', 'Kecepatan', 'Keramahan', 'Fasilitas', 'Rata-rata', 'Saran/Kritik', 'Tanggal'],
      ...filteredData.map(r => [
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
    a.download = `laporan-kuesioner-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    onShowAlert('success', 'Berhasil', 'Laporan berhasil diekspor');
  };

  const exportSummaryReport = () => {
    const summaryContent = [
      ['LAPORAN RINGKASAN KUESIONER KEPUASAN PASIEN'],
      ['RS Sehat Sejahtera'],
      [''],
      ['Periode Laporan:', `${dateRange.startDate || 'Semua'} - ${dateRange.endDate || 'Semua'}`],
      ['Tanggal Dibuat:', new Date().toLocaleDateString('id-ID')],
      [''],
      ['STATISTIK UTAMA'],
      ['Total Responden:', totalResponses],
      ['Rata-rata Rating Keseluruhan:', `${averageRating}/5`],
      [''],
      ['RATA-RATA RATING PER KATEGORI'],
      ['Kepuasan Pelayanan:', totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kepuasanPelayanan, 0) / totalResponses).toFixed(2) : '0'],
      ['Kebersihan Rumah Sakit:', totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kebersihanRumahSakit, 0) / totalResponses).toFixed(2) : '0'],
      ['Kecepatan Pelayanan:', totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.kecepatenPelayanan, 0) / totalResponses).toFixed(2) : '0'],
      ['Keramahan Staff:', totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.keramahanStaf, 0) / totalResponses).toFixed(2) : '0'],
      ['Fasilitas Rumah Sakit:', totalResponses > 0 ? (filteredData.reduce((sum, r) => sum + r.fasilitasRumahSakit, 0) / totalResponses).toFixed(2) : '0'],
      [''],
      ['DISTRIBUSI TINGKAT KEPUASAN'],
      ['Sangat Puas (Rating 5):', `${satisfactionLevels.sangat_puas} responden (${totalResponses > 0 ? ((satisfactionLevels.sangat_puas / totalResponses) * 100).toFixed(1) : 0}%)`],
      ['Puas (Rating 4):', `${satisfactionLevels.puas} responden (${totalResponses > 0 ? ((satisfactionLevels.puas / totalResponses) * 100).toFixed(1) : 0}%)`],
      ['Cukup (Rating 3):', `${satisfactionLevels.cukup} responden (${totalResponses > 0 ? ((satisfactionLevels.cukup / totalResponses) * 100).toFixed(1) : 0}%)`],
      ['Kurang Puas (Rating ≤2):', `${satisfactionLevels.kurang} responden (${totalResponses > 0 ? ((satisfactionLevels.kurang / totalResponses) * 100).toFixed(1) : 0}%)`],
    ].map(row => Array.isArray(row) ? row.join(',') : row).join('\n');

    const blob = new Blob([summaryContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ringkasan-laporan-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    onShowAlert('success', 'Berhasil', 'Laporan ringkasan berhasil diekspor');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Laporan Kuesioner</h2>
          <p className="text-gray-600">Analisis dan laporan data kuesioner kepuasan pasien</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Mulai</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Akhir</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Laporan</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="summary">Ringkasan</option>
              <option value="detailed">Detail</option>
              <option value="analytics">Analitik</option>
            </select>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={exportSummaryReport}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Ringkasan
            </button>
            <button
              onClick={exportDetailedReport}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <FileText className="w-4 h-4 mr-2" />
              Detail
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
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
                <Star className="w-6 h-6 text-yellow-600" />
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
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Sangat Puas</p>
              <p className="text-2xl font-bold text-gray-900">{satisfactionLevels.sangat_puas}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Periode</p>
              <p className="text-sm font-bold text-gray-900">
                {dateRange.startDate && dateRange.endDate 
                  ? `${dateRange.startDate} - ${dateRange.endDate}`
                  : 'Semua Data'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Perbandingan Rating</h3>
          </div>
          <Bar
            data={ratingComparisonData}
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
          <div className="flex items-center mb-4">
            <PieChartIcon className="w-5 h-5 text-green-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Distribusi Kepuasan</h3>
          </div>
          <Pie
            data={satisfactionDistribution}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom' as const,
                },
              },
            }}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-4">
            <PieChartIcon className="w-5 h-5 text-purple-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Distribusi Jenis Kelamin</h3>
          </div>
          <Pie
            data={genderDistribution}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom' as const,
                },
              },
            }}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Distribusi Umur</h3>
          </div>
          <Bar
            data={ageDistribution}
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
                },
              },
            }}
          />
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center mb-4">
          <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Tren Bulanan Responden</h3>
        </div>
        <Line
          data={monthlyTrendData}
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
              },
            },
          }}
        />
      </div>

      {/* Detailed Statistics Table */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Statistik Detail</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kategori
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rata-rata
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating 5
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating 4
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating 3
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating ≤2
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Kepuasan Pelayanan', field: 'kepuasanPelayanan' },
                { name: 'Kebersihan', field: 'kebersihanRumahSakit' },
                { name: 'Kecepatan', field: 'kecepatenPelayanan' },
                { name: 'Keramahan', field: 'keramahanStaf' },
                { name: 'Fasilitas', field: 'fasilitasRumahSakit' },
              ].map((category) => {
                const avg = totalResponses > 0 
                  ? (filteredData.reduce((sum, r) => sum + (r as any)[category.field], 0) / totalResponses).toFixed(2)
                  : '0';
                const rating5 = filteredData.filter(r => (r as any)[category.field] === 5).length;
                const rating4 = filteredData.filter(r => (r as any)[category.field] === 4).length;
                const rating3 = filteredData.filter(r => (r as any)[category.field] === 3).length;
                const ratingLow = filteredData.filter(r => (r as any)[category.field] <= 2).length;

                return (
                  <tr key={category.field}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {category.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {avg}/5
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                      {rating5}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                      {rating4}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">
                      {rating3}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                      {ratingLow}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Laporan;