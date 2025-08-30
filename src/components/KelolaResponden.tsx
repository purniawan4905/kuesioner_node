import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  User,
  Phone,
  MapPin,
  Calendar,
  Star,
  FileText,
  Settings
} from 'lucide-react';
import axios from 'axios';
import { QuestionnaireResponse } from '../types';

interface KelolaRespondenProps {
  onShowAlert: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const KelolaResponden: React.FC<KelolaRespondenProps> = ({ onShowAlert }) => {
  const [responses, setResponses] = useState<QuestionnaireResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [editingResponse, setEditingResponse] = useState<QuestionnaireResponse | null>(null);
  const [questionnaireDescription, setQuestionnaireDescription] = useState({
    title: 'Kuesioner Kepuasan Pasien',
    subtitle: 'RS Sehat Sejahtera',
    description: 'Mohon berikan penilaian Anda terhadap pelayanan rumah sakit kami',
    instructions: 'Silakan isi semua kolom yang tersedia dengan lengkap dan jujur'
  });
  const [formData, setFormData] = useState<Partial<QuestionnaireResponse>>({
    nama: '',
    umur: 0,
    jenisKelamin: 'Laki-laki',
    noTelepon: '',
    alamat: '',
    kepuasanPelayanan: 5,
    kebersihanRumahSakit: 5,
    kecepatenPelayanan: 5,
    keramahanStaf: 5,
    fasilitasRumahSakit: 5,
    saranKritik: '',
    tanggalIsi: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchResponses();
    fetchQuestionnaireDescription();
  }, []);

  const fetchResponses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/responses', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResponses(response.data);
    } catch (error) {
      onShowAlert('error', 'Error', 'Gagal mengambil data responden');
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestionnaireDescription = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get('/api/admin/questionnaire-description', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data) {
        setQuestionnaireDescription(response.data);
      }
    } catch (error) {
      console.log('Using default description');
    }
  };

  const handleDescriptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      await axios.post('/api/admin/questionnaire-description', questionnaireDescription, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowDescriptionModal(false);
      onShowAlert('success', 'Berhasil', 'Deskripsi kuesioner berhasil diperbarui');
    } catch (error) {
      onShowAlert('error', 'Error', 'Gagal memperbarui deskripsi kuesioner');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'umur' ? parseInt(value) || 0 : value
    }));
  };

  const handleRatingChange = (field: string, rating: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: rating
    }));
  };

  const openAddModal = () => {
    setEditingResponse(null);
    setFormData({
      nama: '',
      umur: 0,
      jenisKelamin: 'Laki-laki',
      noTelepon: '',
      alamat: '',
      kepuasanPelayanan: 5,
      kebersihanRumahSakit: 5,
      kecepatenPelayanan: 5,
      keramahanStaf: 5,
      fasilitasRumahSakit: 5,
      saranKritik: '',
      tanggalIsi: new Date().toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const openEditModal = (response: QuestionnaireResponse) => {
    setEditingResponse(response);
    setFormData(response);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('adminToken');
      
      if (editingResponse) {
        // Update existing response
        await axios.put(`/api/admin/responses/${editingResponse._id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        onShowAlert('success', 'Berhasil', 'Data responden berhasil diperbarui');
      } else {
        // Create new response
        await axios.post('/api/admin/responses', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        onShowAlert('success', 'Berhasil', 'Data responden berhasil ditambahkan');
      }
      
      setShowModal(false);
      fetchResponses();
    } catch (error) {
      onShowAlert('error', 'Error', 'Gagal menyimpan data responden');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus data ini?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`/api/admin/responses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setResponses(responses.filter(r => r._id !== id));
      onShowAlert('success', 'Berhasil', 'Data responden berhasil dihapus');
    } catch (error) {
      onShowAlert('error', 'Error', 'Gagal menghapus data responden');
    }
  };

  const StarRating = ({ field, label, value }: { field: string; label: string; value: number }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleRatingChange(field, star)}
            className={`p-1 transition-colors duration-200 ${
              star <= value
                ? 'text-yellow-400 hover:text-yellow-500'
                : 'text-gray-300 hover:text-gray-400'
            }`}
          >
            <Star className="w-6 h-6 fill-current" />
          </button>
        ))}
      </div>
    </div>
  );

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
          <h2 className="text-2xl font-bold text-gray-900">Kelola Responden</h2>
          <p className="text-gray-600">Tambah, edit, dan hapus data responden</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowDescriptionModal(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Settings className="w-4 h-4 mr-2" />
            Kelola Deskripsi
          </button>
          <button
            onClick={openAddModal}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Tambah Responden
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Responden
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kontak
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating Rata-rata
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tanggal
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {responses.map((response) => (
                <tr key={response._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{response.nama}</div>
                        <div className="text-sm text-gray-500">{response.jenisKelamin}, {response.umur} tahun</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{response.noTelepon}</div>
                    <div className="text-sm text-gray-500 truncate max-w-xs">{response.alamat}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 mr-1" />
                      <span className="text-sm font-medium">
                        {((response.kepuasanPelayanan + response.kebersihanRumahSakit + response.kecepatenPelayanan + response.keramahanStaf + response.fasilitasRumahSakit) / 5).toFixed(1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {response.tanggalIsi}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openEditModal(response)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(response._id!)}
                        className="text-red-600 hover:text-red-900 p-1 rounded"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 shadow-lg rounded-md bg-white max-h-screen overflow-y-auto">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingResponse ? 'Edit Responden' : 'Tambah Responden Baru'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-800 mb-4">Data Pribadi</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-2" />
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        name="nama"
                        value={formData.nama}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Masukkan nama lengkap"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar className="w-4 h-4 inline mr-2" />
                        Umur
                      </label>
                      <input
                        type="number"
                        name="umur"
                        value={formData.umur}
                        onChange={handleInputChange}
                        required
                        min="1"
                        max="100"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Umur"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin</label>
                      <select
                        name="jenisKelamin"
                        value={formData.jenisKelamin}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-2" />
                        Nomor Telepon
                      </label>
                      <input
                        type="tel"
                        name="noTelepon"
                        value={formData.noTelepon}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="08xxxxxxxxxx"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-2" />
                        Alamat
                      </label>
                      <textarea
                        name="alamat"
                        value={formData.alamat}
                        onChange={handleInputChange}
                        required
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Masukkan alamat lengkap"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Pengisian</label>
                      <input
                        type="date"
                        name="tanggalIsi"
                        value={formData.tanggalIsi}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Ratings */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-md font-medium text-gray-800 mb-4">Penilaian Pelayanan</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <StarRating
                      field="kepuasanPelayanan"
                      label="Kepuasan Pelayanan"
                      value={formData.kepuasanPelayanan || 5}
                    />

                    <StarRating
                      field="kebersihanRumahSakit"
                      label="Kebersihan Rumah Sakit"
                      value={formData.kebersihanRumahSakit || 5}
                    />

                    <StarRating
                      field="kecepatenPelayanan"
                      label="Kecepatan Pelayanan"
                      value={formData.kecepatenPelayanan || 5}
                    />

                    <StarRating
                      field="keramahanStaf"
                      label="Keramahan Staff"
                      value={formData.keramahanStaf || 5}
                    />

                    <div className="md:col-span-2">
                      <StarRating
                        field="fasilitasRumahSakit"
                        label="Fasilitas Rumah Sakit"
                        value={formData.fasilitasRumahSakit || 5}
                      />
                    </div>
                  </div>
                </div>

                {/* Feedback */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Saran dan Kritik
                  </label>
                  <textarea
                    name="saranKritik"
                    value={formData.saranKritik}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Masukkan saran dan kritik (opsional)"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {editingResponse ? 'Perbarui' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Description Management Modal */}
      {showDescriptionModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Kelola Deskripsi Kuesioner</h3>
                <button
                  onClick={() => setShowDescriptionModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleDescriptionSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FileText className="w-4 h-4 inline mr-2" />
                    Judul Kuesioner
                  </label>
                  <input
                    type="text"
                    value={questionnaireDescription.title}
                    onChange={(e) => setQuestionnaireDescription(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Judul kuesioner"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
                  <input
                    type="text"
                    value={questionnaireDescription.subtitle}
                    onChange={(e) => setQuestionnaireDescription(prev => ({ ...prev, subtitle: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Subtitle kuesioner"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
                  <textarea
                    value={questionnaireDescription.description}
                    onChange={(e) => setQuestionnaireDescription(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Deskripsi kuesioner"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Instruksi</label>
                  <textarea
                    value={questionnaireDescription.instructions}
                    onChange={(e) => setQuestionnaireDescription(prev => ({ ...prev, instructions: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Instruksi pengisian kuesioner"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setShowDescriptionModal(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KelolaResponden;