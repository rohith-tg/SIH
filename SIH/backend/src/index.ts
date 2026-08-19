import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import authRoutes from './routes/auth';
import locationRoutes from './routes/locations';
import waterSourceRoutes from './routes/waterSources';
import healthReportRoutes from './routes/healthReports';
import riskRoutes from './routes/risk';
import alertRoutes from './routes/alerts';
import consultationRoutes from './routes/consultations';
import dashboardRoutes from './routes/dashboard';
import simulateRoutes from './routes/simulate';

dotenv.config();

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/water-sources', waterSourceRoutes);
app.use('/api/health-reports', healthReportRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/simulate', simulateRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jalraksha';

async function startServer() {
  try {
    console.log(`📡 Connecting to MongoDB at ${MONGO_URI}...`);
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    console.log('✅ MongoDB connected successfully');

    const { seedDatabase } = await import('./data/seed');
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`\n🚀 JalRaksha AI Backend running on http://localhost:${PORT}`);
      console.log(`📡 Health check available at http://localhost:${PORT}/api/health\n`);
    });
  } catch (err: any) {
    console.error('\n❌ Could not connect to MongoDB:', err.message);
    console.log('\n💡 Please ensure MongoDB is running:');
    console.log('   1. Local MongoDB: run "mongod" or start the Windows MongoDB service');
    console.log('   2. Docker: run "docker run -d -p 27017:27017 --name mongodb mongo:latest"');
    console.log('   3. MongoDB Atlas: set MONGODB_URI in backend/.env to your cloud connection string\n');
    process.exit(1);
  }
}

startServer();

export default app;
