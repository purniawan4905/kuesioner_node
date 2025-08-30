export interface QuestionnaireResponse {
  _id?: string;
  nama: string;
  umur: number;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  noTelepon: string;
  alamat: string;
  kepuasanPelayanan: number;
  kebersihanRumahSakit: number;
  kecepatenPelayanan: number;
  keramahanStaf: number;
  fasilitasRumahSakit: number;
  saranKritik: string;
  tanggalIsi: string;
}

export interface Admin {
  _id?: string;
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}