"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_1 = __importDefault(require("./routes/auth"));
const locations_1 = __importDefault(require("./routes/locations"));
const waterSources_1 = __importDefault(require("./routes/waterSources"));
const healthReports_1 = __importDefault(require("./routes/healthReports"));
const risk_1 = __importDefault(require("./routes/risk"));
const alerts_1 = __importDefault(require("./routes/alerts"));
const consultations_1 = __importDefault(require("./routes/consultations"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const simulate_1 = __importDefault(require("./routes/simulate"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: '*' }));
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_1.default);
app.use('/api/locations', locations_1.default);
app.use('/api/water-sources', waterSources_1.default);
app.use('/api/health-reports', healthReports_1.default);
app.use('/api/risk', risk_1.default);
app.use('/api/alerts', alerts_1.default);
app.use('/api/consultations', consultations_1.default);
app.use('/api/dashboard', dashboard_1.default);
app.use('/api/simulate', simulate_1.default);
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/jalraksha';
async function startServer() {
    try {
        console.log(`📡 Connecting to MongoDB at ${MONGO_URI}...`);
        await mongoose_1.default.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 });
        console.log('✅ MongoDB connected successfully');
        const { seedDatabase } = await Promise.resolve().then(() => __importStar(require('./data/seed')));
        await seedDatabase();
        app.listen(PORT, () => {
            console.log(`\n🚀 JalRaksha AI Backend running on http://localhost:${PORT}`);
            console.log(`📡 Health check available at http://localhost:${PORT}/api/health\n`);
        });
    }
    catch (err) {
        console.error('\n❌ Could not connect to MongoDB:', err.message);
        console.log('\n💡 Please ensure MongoDB is running:');
        console.log('   1. Local MongoDB: run "mongod" or start the Windows MongoDB service');
        console.log('   2. Docker: run "docker run -d -p 27017:27017 --name mongodb mongo:latest"');
        console.log('   3. MongoDB Atlas: set MONGODB_URI in backend/.env to your cloud connection string\n');
        process.exit(1);
    }
}
startServer();
exports.default = app;
