import React, { useState } from 'react';
import { Star, Send, User, Phone, MapPin, Calendar, ChevronRight, Heart, MessageSquare, Stethoscope, Building, Users, Sparkles } from 'lucide-react';
import axios from 'axios';

interface FormData {
  nama: string;
  umur: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan' | '';
  noTelepon: string;
  alamat: string;
  kepuasanPelayanan: number;
  kebersihanRumahSakit: number;
  kecepatenPelayanan: number;
  keramahanStaf: number;
  fasilitasRumahSakit: number;
  saranKritik: string;
}

const QuestionnaireForm: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<FormData>({
    nama: '',
    umur: '',
    jenisKelamin: '',
    noTelepon: '',
    alamat: '',
    kepuasanPelayanan: 0,
    kebersihanRumahSakit: 0,
    kecepatenPelayanan: 0,
    keramahanStaf: 0,
    fasilitasRumahSakit: 0,
    saranKritik: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (field: keyof FormData, rating: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: rating
    }));
  };

  const StarRating = ({ field, label, value }: { field: keyof FormData; label: string; value: number }) => (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-3">{label}</label>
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
            <Star className="w-8 h-8 fill-current" />
          </button>
        ))}
      </div>
    </div>
  );

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await axios.post('/api/questionnaire', {
        ...formData,
        umur: parseInt(formData.umur),
        tanggalIsi: new Date().toISOString().split('T')[0]
      });
      setIsSuccess(true);
    } catch (error) {
      console.error('Error submitting form:', error);
      setError('Terjadi kesalahan saat mengirim data. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
          <div className="w-20 h-20 bg-gradient-to-r from-green-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Terima Kasih!</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Kuesioner Anda telah berhasil dikirim. Masukan Anda sangat berharga untuk meningkatkan kualitas pelayanan kami.
          </p>
          <div className="flex items-center justify-center mb-6">
            <Heart className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-sm text-gray-500">RS Sebening Kasih</span>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Isi Kuesioner Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-green-600 to-blue-600 p-6 text-white">
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-4">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold mb-1">Kuesioner Kepuasan Pasien</h1>
                <p className="text-green-100">RS Sebening Kasih</p>
              </div>
            </div>
            
            <div className="mt-6 flex items-center">
              <div className="flex-1 bg-white bg-opacity-20 rounded-full h-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 4) * 100}%` }}
                />
              </div>
              <span className="ml-3 text-sm">Langkah {currentStep} dari 4</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Data Diri</h3>
                  <p className="text-gray-600">Mohon isi data diri Anda dengan lengkap</p>
                </div>
                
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan nama lengkap"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="">Pilih</option>
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="08xxxxxxxxxx"
                  />
                </div>

                <div>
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
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Masukkan alamat lengkap"
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Penilaian Pelayanan Medis</h3>
                  <p className="text-gray-600">Berikan penilaian terhadap kualitas pelayanan medis</p>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center mb-2">
                    <Stethoscope className="w-5 h-5 text-blue-600 mr-2" />
                    <h4 className="font-medium text-blue-800">Pelayanan Medis</h4>
                  </div>
                  <StarRating
                    field="kepuasanPelayanan"
                    label="Kepuasan Terhadap Pelayanan Dokter dan Perawat"
                    value={formData.kepuasanPelayanan}
                  />
                </div>

                <div className="bg-green-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center mb-2">
                    <Users className="w-5 h-5 text-green-600 mr-2" />
                    <h4 className="font-medium text-green-800">Keramahan Staff</h4>
                  </div>
                  <StarRating
                    field="keramahanStaf"
                    label="Keramahan dan Kesopanan Staff Rumah Sakit"
                    value={formData.keramahanStaf}
                  />
                </div>

                <StarRating
                  field="kecepatenPelayanan"
                  label="Kecepatan Pelayanan dan Waktu Tunggu"
                  value={formData.kecepatenPelayanan}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Fasilitas & Kebersihan</h3>
                  <p className="text-gray-600">Penilaian terhadap fasilitas dan kebersihan rumah sakit</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center mb-2">
                    <Sparkles className="w-5 h-5 text-purple-600 mr-2" />
                    <h4 className="font-medium text-purple-800">Kebersihan</h4>
                  </div>
                  <StarRating
                    field="kebersihanRumahSakit"
                    label="Kebersihan Ruangan, Toilet, dan Area Rumah Sakit"
                    value={formData.kebersihanRumahSakit}
                  />
                </div>

                <div className="bg-indigo-50 p-4 rounded-lg mb-6">
                  <div className="flex items-center mb-2">
                    <Building className="w-5 h-5 text-indigo-600 mr-2" />
                    <h4 className="font-medium text-indigo-800">Fasilitas</h4>
                  </div>
                  <StarRating
                    field="fasilitasRumahSakit"
                    label="Kelengkapan dan Kualitas Fasilitas Rumah Sakit"
                    value={formData.fasilitasRumahSakit}
                  />
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center mb-2">
                    <MessageSquare className="w-6 h-6 text-blue-600 mr-2" />
                    <h3 className="text-xl font-bold text-gray-800">Saran dan Kritik</h3>
                  </div>
                  <p className="text-gray-600">Masukan Anda sangat berharga untuk kami</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MessageSquare className="w-4 h-4 inline mr-2" />
                    Saran dan Kritik untuk Perbaikan Pelayanan (Opsional)
                  </label>
                  <textarea
                    name="saranKritik"
                    value={formData.saranKritik}
                    onChange={handleInputChange}
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Tuliskan saran dan kritik Anda untuk membantu kami meningkatkan kualitas pelayanan..."
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Ringkasan Data Anda:</h4>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p><span className="font-medium">Nama:</span> {formData.nama}</p>
                    <p><span className="font-medium">Umur:</span> {formData.umur} tahun</p>
                    <p><span className="font-medium">Jenis Kelamin:</span> {formData.jenisKelamin}</p>
                    <p><span className="font-medium">Telepon:</span> {formData.noTelepon}</p>
                    <p><span className="font-medium">Rata-rata Rating:</span> {
                      formData.kepuasanPelayanan > 0 && formData.kebersihanRumahSakit > 0 && formData.kecepatenPelayanan > 0 && formData.keramahanStaf > 0 && formData.fasilitasRumahSakit > 0
                        ? ((formData.kepuasanPelayanan + formData.kebersihanRumahSakit + formData.kecepatenPelayanan + formData.keramahanStaf + formData.fasilitasRumahSakit) / 5).toFixed(1)
                        : '0'
                    }/5</p>
                    {formData.saranKritik && (
                      <p><span className="font-medium">Saran/Kritik:</span> {formData.saranKritik.substring(0, 50)}{formData.saranKritik.length > 50 ? '...' : ''}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                  currentStep === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Sebelumnya
              </button>

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={
                    (currentStep === 1 && (!formData.nama || !formData.umur || !formData.jenisKelamin || !formData.noTelepon || !formData.alamat)) ||
                    (currentStep === 2 && (formData.kepuasanPelayanan === 0 || formData.keramahanStaf === 0 || formData.kecepatenPelayanan === 0)) ||
                    (currentStep === 3 && (formData.kebersihanRumahSakit === 0 || formData.fasilitasRumahSakit === 0))
                  }
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center ${
                    (currentStep === 1 && (!formData.nama || !formData.umur || !formData.jenisKelamin || !formData.noTelepon || !formData.alamat)) ||
                    (currentStep === 2 && (formData.kepuasanPelayanan === 0 || formData.keramahanStaf === 0 || formData.kecepatenPelayanan === 0)) ||
                    (currentStep === 3 && (formData.kebersihanRumahSakit === 0 || formData.fasilitasRumahSakit === 0))
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  Selanjutnya
                  <ChevronRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center ${
                    isSubmitting
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 transform hover:scale-105 shadow-lg'
                  } text-white`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Kirim Kuesioner
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-center mb-2">
              <Heart className="w-4 h-4 text-red-500 mr-2" />
              <span className="text-sm font-medium text-gray-700">RS Sebening Kasih</span>
            </div>
            <p className="text-xs text-gray-500">
              Melayani dengan sepenuh hati untuk kesehatan Anda
            </p>
            <div className="mt-2 text-xs text-gray-400">
              © 2024 RS Sebening Kasih. Semua hak dilindungi.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionnaireForm;