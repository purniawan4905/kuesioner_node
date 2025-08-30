const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital-questionnaire';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  createDefaultAdmin();
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Schemas
const questionnaireSchema = new mongoose.Schema({
  nama: { type: String, required: true },
  umur: { type: Number, required: true },
  jenisKelamin: { type: String, enum: ['Laki-laki', 'Perempuan'], required: true },
  noTelepon: { type: String, required: true },
  alamat: { type: String, required: true },
  kepuasanPelayanan: { type: Number, min: 1, max: 5, required: true },
  kebersihanRumahSakit: { type: Number, min: 1, max: 5, required: true },
  kecepatenPelayanan: { type: Number, min: 1, max: 5, required: true },
  keramahanStaf: { type: Number, min: 1, max: 5, required: true },
  fasilitasRumahSakit: { type: Number, min: 1, max: 5, required: true },
  saranKritik: { type: String, default: '' },
  tanggalIsi: { type: String, required: true }
}, {
  timestamps: true
});

const questionnaireDescriptionSchema = new mongoose.Schema({
  title: { type: String, default: 'Kuesioner Kepuasan Pasien' },
  subtitle: { type: String, default: 'RS Sehat Sejahtera' },
  description: { type: String, default: 'Mohon berikan penilaian Anda terhadap pelayanan rumah sakit kami' },
  instructions: { type: String, default: 'Silakan isi semua kolom yang tersedia dengan lengkap dan jujur' }
}, {
  timestamps: true
});

const notificationSchema = new mongoose.Schema({
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, {
  timestamps: true
});

// Models
const Questionnaire = mongoose.model('Questionnaire', questionnaireSchema);
const QuestionnaireDescription = mongoose.model('QuestionnaireDescription', questionnaireDescriptionSchema);
const Notification = mongoose.model('Notification', notificationSchema);
const Admin = mongoose.model('Admin', adminSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Create default admin
async function createDefaultAdmin() {
  try {
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const defaultAdmin = new Admin({
        username: 'admin',
        email: 'admin@hospital.com',
        password: hashedPassword
      });
      await defaultAdmin.save();
      console.log('Default admin created - Username: admin, Password: admin123');
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
}

// Middleware for admin authentication
const authenticateAdmin = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'Access token required' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = await Admin.findById(decoded.adminId);
    if (!admin) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Routes

// Submit questionnaire
app.post('/api/questionnaire', async (req, res) => {
  try {
    const questionnaire = new Questionnaire(req.body);
    await questionnaire.save();
    
    // Create notification for new response
    const notification = new Notification({
      message: `Responden baru: ${req.body.nama} telah mengisi kuesioner`,
      type: 'info'
    });
    await notification.save();
    
    res.status(201).json({ 
      message: 'Kuesioner berhasil disimpan',
      data: questionnaire 
    });
  } catch (error) {
    console.error('Error saving questionnaire:', error);
    res.status(400).json({ 
      message: 'Error menyimpan kuesioner',
      error: error.message 
    });
  }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find admin
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    // Generate token
    const token = jwt.sign(
      { adminId: admin._id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login berhasil',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all questionnaire responses (admin only)
app.get('/api/admin/responses', authenticateAdmin, async (req, res) => {
  try {
    const responses = await Questionnaire.find().sort({ createdAt: -1 });
    res.json(responses);
  } catch (error) {
    console.error('Error fetching responses:', error);
    res.status(500).json({ message: 'Error mengambil data respon' });
  }
});

// Create new response (admin only)
app.post('/api/admin/responses', authenticateAdmin, async (req, res) => {
  try {
    const questionnaire = new Questionnaire(req.body);
    await questionnaire.save();
    res.status(201).json({ 
      message: 'Data responden berhasil ditambahkan',
      data: questionnaire 
    });
  } catch (error) {
    console.error('Error creating response:', error);
    res.status(400).json({ 
      message: 'Error menambahkan data responden',
      error: error.message 
    });
  }
});

// Update response (admin only)
app.put('/api/admin/responses/:id', authenticateAdmin, async (req, res) => {
  try {
    const response = await Questionnaire.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!response) {
      return res.status(404).json({ message: 'Respon tidak ditemukan' });
    }
    res.json({ 
      message: 'Data responden berhasil diperbarui',
      data: response 
    });
  } catch (error) {
    console.error('Error updating response:', error);
    res.status(400).json({ 
      message: 'Error memperbarui data responden',
      error: error.message 
    });
  }
});

// Get response statistics (admin only)
app.get('/api/admin/statistics', authenticateAdmin, async (req, res) => {
  try {
    const totalResponses = await Questionnaire.countDocuments();
    
    const averageRatings = await Questionnaire.aggregate([
      {
        $group: {
          _id: null,
          avgKepuasan: { $avg: "$kepuasanPelayanan" },
          avgKebersihan: { $avg: "$kebersihanRumahSakit" },
          avgKecepatan: { $avg: "$kecepatenPelayanan" },
          avgKeramahan: { $avg: "$keramahanStaf" },
          avgFasilitas: { $avg: "$fasilitasRumahSakit" }
        }
      }
    ]);

    const genderDistribution = await Questionnaire.aggregate([
      {
        $group: {
          _id: "$jenisKelamin",
          count: { $sum: 1 }
        }
      }
    ]);

    const ageDistribution = await Questionnaire.aggregate([
      {
        $bucket: {
          groupBy: "$umur",
          boundaries: [0, 20, 31, 41, 51, 61, 100],
          default: "Other",
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);

    res.json({
      totalResponses,
      averageRatings: averageRatings[0] || {},
      genderDistribution,
      ageDistribution
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ message: 'Error mengambil statistik' });
  }
});

// Get notifications (admin only)
app.get('/api/admin/notifications', authenticateAdmin, async (req, res) => {
  try {
    const notifications = await Notification.find({ isRead: false })
      .sort({ createdAt: -1 })
      .limit(10);
    
    const formattedNotifications = notifications.map(notif => ({
      _id: notif._id,
      message: notif.message,
      type: notif.type,
      time: notif.createdAt.toLocaleString('id-ID')
    }));
    
    res.json(formattedNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Error mengambil notifikasi' });
  }
});

// Mark notifications as read (admin only)
app.put('/api/admin/notifications/read', authenticateAdmin, async (req, res) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true });
    res.json({ message: 'Notifikasi berhasil ditandai sebagai dibaca' });
  } catch (error) {
    console.error('Error marking notifications as read:', error);
    res.status(500).json({ message: 'Error menandai notifikasi' });
  }
});

// Get questionnaire description (admin only)
app.get('/api/admin/questionnaire-description', authenticateAdmin, async (req, res) => {
  try {
    let description = await QuestionnaireDescription.findOne();
    if (!description) {
      description = new QuestionnaireDescription();
      await description.save();
    }
    res.json(description);
  } catch (error) {
    console.error('Error fetching questionnaire description:', error);
    res.status(500).json({ message: 'Error mengambil deskripsi kuesioner' });
  }
});

// Update questionnaire description (admin only)
app.post('/api/admin/questionnaire-description', authenticateAdmin, async (req, res) => {
  try {
    let description = await QuestionnaireDescription.findOne();
    if (!description) {
      description = new QuestionnaireDescription(req.body);
    } else {
      Object.assign(description, req.body);
    }
    await description.save();
    res.json({ 
      message: 'Deskripsi kuesioner berhasil diperbarui',
      data: description 
    });
  } catch (error) {
    console.error('Error updating questionnaire description:', error);
    res.status(400).json({ 
      message: 'Error memperbarui deskripsi kuesioner',
      error: error.message 
    });
  }
});

// Delete response (admin only)
app.delete('/api/admin/responses/:id', authenticateAdmin, async (req, res) => {
  try {
    const response = await Questionnaire.findByIdAndDelete(req.params.id);
    if (!response) {
      return res.status(404).json({ message: 'Respon tidak ditemukan' });
    }
    res.json({ message: 'Respon berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting response:', error);
    res.status(500).json({ message: 'Error menghapus respon' });
  }
});

// Backup database (admin only)
app.get('/api/admin/backup', authenticateAdmin, async (req, res) => {
  try {
    const responses = await Questionnaire.find();
    const descriptions = await QuestionnaireDescription.find();
    const notifications = await Notification.find();
    
    const backupData = {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      data: {
        questionnaires: responses,
        descriptions: descriptions,
        notifications: notifications
      },
      summary: {
        totalResponses: responses.length,
        totalDescriptions: descriptions.length,
        totalNotifications: notifications.length
      }
    };
    
    res.json(backupData);
  } catch (error) {
    console.error('Error creating backup:', error);
    res.status(500).json({ message: 'Error membuat backup database' });
  }
});

// Export all data (admin only)
app.get('/api/admin/export-all', authenticateAdmin, async (req, res) => {
  try {
    const responses = await Questionnaire.find().sort({ createdAt: -1 });
    res.json(responses);
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ message: 'Error mengekspor semua data' });
  }
});
// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server berjalan dengan baik',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({ 
    message: 'Terjadi kesalahan pada server',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`MongoDB URI: ${MONGODB_URI}`);
  console.log('Available endpoints:');
  console.log('- POST /api/questionnaire - Submit questionnaire');
  console.log('- POST /api/admin/login - Admin login');
  console.log('- GET /api/admin/responses - Get all responses (admin)');
  console.log('- POST /api/admin/responses - Create response (admin)');
  console.log('- PUT /api/admin/responses/:id - Update response (admin)');
  console.log('- GET /api/admin/statistics - Get statistics (admin)');
  console.log('- GET /api/admin/notifications - Get notifications (admin)');
  console.log('- PUT /api/admin/notifications/read - Mark notifications as read (admin)');
  console.log('- GET /api/admin/questionnaire-description - Get questionnaire description (admin)');
  console.log('- POST /api/admin/questionnaire-description - Update questionnaire description (admin)');
  console.log('- DELETE /api/admin/responses/:id - Delete response (admin)');
  console.log('- GET /api/health - Health check');
});

module.exports = app;