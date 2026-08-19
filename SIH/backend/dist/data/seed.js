"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const User_1 = __importDefault(require("../models/User"));
const Location_1 = __importDefault(require("../models/Location"));
const WaterSource_1 = __importDefault(require("../models/WaterSource"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Alert_1 = __importDefault(require("../models/Alert"));
const Consultation_1 = __importDefault(require("../models/Consultation"));
const HealthReport_1 = __importDefault(require("../models/HealthReport"));
const riskEngine_1 = require("../ai/riskEngine");
// Northeast India locations with realistic coordinates
const locationData = [
    // States
    { name: 'Assam', type: 'state', state: 'Assam', coordinates: { lat: 26.2006, lng: 92.9376 }, population: 35607039 },
    { name: 'Meghalaya', type: 'state', state: 'Meghalaya', coordinates: { lat: 25.4670, lng: 91.3662 }, population: 3366710 },
    { name: 'Manipur', type: 'state', state: 'Manipur', coordinates: { lat: 24.6637, lng: 93.9063 }, population: 3091545 },
    { name: 'Nagaland', type: 'state', state: 'Nagaland', coordinates: { lat: 26.1584, lng: 94.5624 }, population: 2249695 },
    { name: 'Tripura', type: 'state', state: 'Tripura', coordinates: { lat: 23.9408, lng: 91.9882 }, population: 3992000 },
    { name: 'Mizoram', type: 'state', state: 'Mizoram', coordinates: { lat: 23.1645, lng: 92.9376 }, population: 1239244 },
    { name: 'Arunachal Pradesh', type: 'state', state: 'Arunachal Pradesh', coordinates: { lat: 28.2180, lng: 94.7278 }, population: 1570458 },
    { name: 'Sikkim', type: 'state', state: 'Sikkim', coordinates: { lat: 27.5330, lng: 88.5122 }, population: 682073 },
    // Assam Districts/Cities
    { name: 'Guwahati', type: 'city', state: 'Assam', district: 'Kamrup Metro', coordinates: { lat: 26.1445, lng: 91.7362 }, population: 962334 },
    { name: 'Dibrugarh', type: 'district', state: 'Assam', district: 'Dibrugarh', coordinates: { lat: 27.4728, lng: 94.9120 }, population: 1327748 },
    { name: 'Jorhat', type: 'district', state: 'Assam', district: 'Jorhat', coordinates: { lat: 26.7509, lng: 94.2037 }, population: 1092256 },
    { name: 'Silchar', type: 'city', state: 'Assam', district: 'Cachar', coordinates: { lat: 24.8333, lng: 92.7789 }, population: 228985 },
    { name: 'Tezpur', type: 'city', state: 'Assam', district: 'Sonitpur', coordinates: { lat: 26.6338, lng: 92.7956 }, population: 101000 },
    { name: 'Barpeta', type: 'district', state: 'Assam', district: 'Barpeta', coordinates: { lat: 26.3224, lng: 91.0048 }, population: 1693622 },
    { name: 'Nagaon', type: 'district', state: 'Assam', district: 'Nagaon', coordinates: { lat: 26.3466, lng: 92.6836 }, population: 2826006 },
    // Capitals
    { name: 'Shillong', type: 'city', state: 'Meghalaya', district: 'East Khasi Hills', coordinates: { lat: 25.5788, lng: 91.8933 }, population: 354759 },
    { name: 'Imphal', type: 'city', state: 'Manipur', district: 'Imphal West', coordinates: { lat: 24.8170, lng: 93.9368 }, population: 414288 },
    { name: 'Kohima', type: 'city', state: 'Nagaland', district: 'Kohima', coordinates: { lat: 25.6751, lng: 94.1086 }, population: 99039 },
    { name: 'Agartala', type: 'city', state: 'Tripura', district: 'West Tripura', coordinates: { lat: 23.8315, lng: 91.2868 }, population: 438011 },
    { name: 'Aizawl', type: 'city', state: 'Mizoram', district: 'Aizawl', coordinates: { lat: 23.7307, lng: 92.7173 }, population: 400309 },
    { name: 'Itanagar', type: 'city', state: 'Arunachal Pradesh', district: 'Papum Pare', coordinates: { lat: 27.0844, lng: 93.6053 }, population: 59490 },
    { name: 'Gangtok', type: 'city', state: 'Sikkim', district: 'East Sikkim', coordinates: { lat: 27.3389, lng: 88.6065 }, population: 100286 },
    // Villages
    { name: 'Rongpur', type: 'village', state: 'Assam', district: 'Barpeta', coordinates: { lat: 26.4012, lng: 91.0891 }, population: 3450 },
    { name: 'Hajo', type: 'village', state: 'Assam', district: 'Kamrup', coordinates: { lat: 26.2441, lng: 91.5308 }, population: 11230 },
    { name: 'Sualkuchi', type: 'village', state: 'Assam', district: 'Kamrup', coordinates: { lat: 26.3292, lng: 91.6177 }, population: 12500 },
    { name: 'Boko', type: 'village', state: 'Assam', district: 'Kamrup', coordinates: { lat: 26.0041, lng: 91.0319 }, population: 8900 },
    { name: 'Nalbari', type: 'village', state: 'Assam', district: 'Nalbari', coordinates: { lat: 26.4477, lng: 91.4369 }, population: 21000 },
    { name: 'Majuli', type: 'village', state: 'Assam', district: 'Majuli', coordinates: { lat: 27.0000, lng: 94.2833 }, population: 167304 },
    { name: 'Haflong', type: 'village', state: 'Assam', district: 'Dima Hasao', coordinates: { lat: 25.1638, lng: 93.0144 }, population: 18000 },
    { name: 'Morigaon', type: 'village', state: 'Assam', district: 'Morigaon', coordinates: { lat: 26.2500, lng: 92.3333 }, population: 15800 },
];
// Synthetic risk inputs per location (deterministic for demo)
const riskInputs = {
    'Rongpur': { pH: 5.8, turbidity: 42, tds: 780, temperature: 32, coliformCount: 280, diarrheaCases: 18, vomitingCases: 12, feverCases: 22, rainfall: 95, sanitationScore: 28, totalPopulation: 3450 },
    'Majuli': { pH: 6.1, turbidity: 28, tds: 620, temperature: 30, coliformCount: 150, diarrheaCases: 12, vomitingCases: 8, feverCases: 15, rainfall: 78, sanitationScore: 35, totalPopulation: 167304 },
    'Haflong': { pH: 6.3, turbidity: 18, tds: 540, temperature: 28, coliformCount: 85, diarrheaCases: 8, vomitingCases: 5, feverCases: 10, rainfall: 55, sanitationScore: 42, totalPopulation: 18000 },
    'Morigaon': { pH: 6.8, turbidity: 12, tds: 480, temperature: 29, coliformCount: 45, diarrheaCases: 5, vomitingCases: 3, feverCases: 7, rainfall: 38, sanitationScore: 55, totalPopulation: 15800 },
    'Barpeta': { pH: 7.0, turbidity: 8, tds: 420, temperature: 28, coliformCount: 22, diarrheaCases: 3, vomitingCases: 2, feverCases: 4, rainfall: 25, sanitationScore: 62, totalPopulation: 1693622 },
    'Nagaon': { pH: 7.1, turbidity: 6, tds: 380, temperature: 27, coliformCount: 15, diarrheaCases: 2, vomitingCases: 1, feverCases: 3, rainfall: 20, sanitationScore: 68, totalPopulation: 2826006 },
    'Dibrugarh': { pH: 7.2, turbidity: 5, tds: 350, temperature: 26, coliformCount: 8, diarrheaCases: 1, vomitingCases: 0, feverCases: 2, rainfall: 15, sanitationScore: 72, totalPopulation: 1327748 },
    'Guwahati': { pH: 7.3, turbidity: 3, tds: 290, temperature: 26, coliformCount: 2, diarrheaCases: 0, vomitingCases: 0, feverCases: 1, rainfall: 12, sanitationScore: 78, totalPopulation: 962334 },
    'Imphal': { pH: 7.2, turbidity: 4, tds: 310, temperature: 25, coliformCount: 5, diarrheaCases: 1, vomitingCases: 0, feverCases: 1, rainfall: 18, sanitationScore: 75, totalPopulation: 414288 },
    'Shillong': { pH: 7.4, turbidity: 2, tds: 180, temperature: 22, coliformCount: 0, diarrheaCases: 0, vomitingCases: 0, feverCases: 0, rainfall: 8, sanitationScore: 85, totalPopulation: 354759 },
    'Agartala': { pH: 7.1, turbidity: 4, tds: 320, temperature: 27, coliformCount: 6, diarrheaCases: 1, vomitingCases: 0, feverCases: 1, rainfall: 16, sanitationScore: 73, totalPopulation: 438011 },
    'Gangtok': { pH: 7.5, turbidity: 1, tds: 120, temperature: 18, coliformCount: 0, diarrheaCases: 0, vomitingCases: 0, feverCases: 0, rainfall: 5, sanitationScore: 90, totalPopulation: 100286 },
    'Aizawl': { pH: 7.3, turbidity: 2, tds: 200, temperature: 23, coliformCount: 1, diarrheaCases: 0, vomitingCases: 0, feverCases: 0, rainfall: 10, sanitationScore: 82, totalPopulation: 400309 },
    'Hajo': { pH: 6.5, turbidity: 14, tds: 510, temperature: 29, coliformCount: 55, diarrheaCases: 4, vomitingCases: 2, feverCases: 5, rainfall: 32, sanitationScore: 50, totalPopulation: 11230 },
    'Sualkuchi': { pH: 6.7, turbidity: 10, tds: 460, temperature: 28, coliformCount: 30, diarrheaCases: 3, vomitingCases: 1, feverCases: 3, rainfall: 28, sanitationScore: 58, totalPopulation: 12500 },
};
async function seedDatabase() {
    try {
        // Check if already seeded
        const existingUsers = await User_1.default.countDocuments();
        if (existingUsers > 0) {
            console.log('📦 Database already seeded, skipping...');
            return;
        }
        console.log('🌱 Seeding database with Northeast India data...');
        // Create users for each role
        const usersData = [
            { name: 'Admin User', email: 'admin@jalraksha.gov.in', password: 'admin123', role: 'admin' },
            { name: 'Dr. Priya Sharma', email: 'doctor@jalraksha.gov.in', password: 'doctor123', role: 'doctor' },
            { name: 'Rahul Bora', email: 'worker@jalraksha.gov.in', password: 'worker123', role: 'health_worker' },
            { name: 'Village Auth', email: 'authority@jalraksha.gov.in', password: 'auth123', role: 'village_authority' },
            { name: 'Community Member', email: 'user@jalraksha.gov.in', password: 'user123', role: 'community_user' },
        ];
        const users = await User_1.default.insertMany(usersData.map(u => ({ ...u })));
        // Manually hash — insertMany doesn't trigger pre-save hooks
        for (const u of usersData) {
            await User_1.default.findOneAndUpdate({ email: u.email }, {}, { new: true });
        }
        // Re-create with proper hashing
        await User_1.default.deleteMany({});
        const createdUsers = [];
        for (const u of usersData) {
            const user = new User_1.default(u);
            await user.save();
            createdUsers.push(user);
        }
        const adminUser = createdUsers[0];
        const doctorUser = createdUsers[1];
        const workerUser = createdUsers[2];
        // Create locations
        const createdLocations = {};
        // First create states
        for (const loc of locationData.filter(l => l.type === 'state')) {
            const created = await new Location_1.default({ ...loc }).save();
            createdLocations[loc.name] = created;
        }
        // Then cities/districts
        for (const loc of locationData.filter(l => l.type === 'city' || l.type === 'district')) {
            const stateDoc = createdLocations[loc.state];
            const riskInput = riskInputs[loc.name] || { pH: 7.0, turbidity: 4, tds: 300, sanitationScore: 70, totalPopulation: loc.population };
            const risk = (0, riskEngine_1.calculateRisk)(riskInput);
            const created = await new Location_1.default({
                ...loc,
                parent: stateDoc?._id,
                currentRiskScore: risk.score,
                currentRiskLevel: risk.level,
                totalCases: (riskInput.diarrheaCases || 0) + (riskInput.feverCases || 0),
                activeCases: riskInput.diarrheaCases || 0,
            }).save();
            createdLocations[loc.name] = created;
        }
        // Then villages
        for (const loc of locationData.filter(l => l.type === 'village')) {
            const districtDoc = Object.values(createdLocations).find((l) => l.district === loc.district && l.type !== 'state') || createdLocations['Assam'];
            const riskInput = riskInputs[loc.name] || { pH: 7.0, turbidity: 8, tds: 420, sanitationScore: 55, totalPopulation: loc.population };
            const risk = (0, riskEngine_1.calculateRisk)(riskInput);
            const cases = (riskInput.diarrheaCases || 0) + (riskInput.feverCases || 0);
            const created = await new Location_1.default({
                ...loc,
                parent: districtDoc?._id,
                currentRiskScore: risk.score,
                currentRiskLevel: risk.level,
                totalCases: cases,
                activeCases: riskInput.diarrheaCases || 0,
            }).save();
            createdLocations[loc.name] = created;
        }
        // Create water sources
        const waterSourceTypes = ['river', 'well', 'pond', 'tap', 'borehole', 'spring'];
        const waterSourceNames = ['Main River Ghat', 'Community Well', 'Village Pond', 'PHC Tap', 'Borehole #1', 'Natural Spring'];
        const villageLocations = Object.values(createdLocations).filter((l) => l.type === 'village' || l.type === 'city');
        for (const loc of villageLocations.slice(0, 12)) {
            for (let i = 0; i < 2; i++) {
                const riskInput = riskInputs[loc.name] || {};
                const pH = (riskInput.pH || 7.0) + (Math.random() * 0.4 - 0.2);
                const turbidity = (riskInput.turbidity || 5) * (0.8 + Math.random() * 0.4);
                const tds = (riskInput.tds || 300) * (0.9 + Math.random() * 0.2);
                const status = turbidity > 20 ? 'unsafe' : turbidity > 10 ? 'moderate' : 'safe';
                await new WaterSource_1.default({
                    name: `${waterSourceNames[i % waterSourceNames.length]} — ${loc.name}`,
                    type: waterSourceTypes[i % waterSourceTypes.length],
                    location: loc._id,
                    coordinates: {
                        lat: loc.coordinates.lat + (Math.random() * 0.02 - 0.01),
                        lng: loc.coordinates.lng + (Math.random() * 0.02 - 0.01),
                    },
                    status,
                    lastTested: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
                    servedPopulation: Math.floor(loc.population * 0.2),
                    latestReading: {
                        pH: Math.round(pH * 10) / 10,
                        turbidity: Math.round(turbidity * 10) / 10,
                        tds: Math.round(tds),
                        temperature: (riskInput.temperature || 28) + Math.random() * 2 - 1,
                        coliformCount: riskInput.coliformCount || 0,
                        timestamp: new Date(),
                    },
                }).save();
            }
        }
        // Create risk assessments (30 days of history)
        for (const [name, loc] of Object.entries(createdLocations)) {
            if (loc.type === 'state')
                continue;
            const baseInput = riskInputs[name] || { pH: 7.0, turbidity: 5, tds: 350, sanitationScore: 65, totalPopulation: loc.population };
            for (let day = 29; day >= 0; day--) {
                const variance = 0.85 + Math.random() * 0.3;
                const input = {
                    ...baseInput,
                    turbidity: (baseInput.turbidity || 5) * variance,
                    diarrheaCases: Math.floor((baseInput.diarrheaCases || 0) * variance),
                    rainfall: (baseInput.rainfall || 15) * variance,
                };
                const risk = (0, riskEngine_1.calculateRisk)(input);
                const date = new Date(Date.now() - day * 24 * 60 * 60 * 1000);
                await new RiskAssessment_1.default({
                    location: loc._id,
                    score: risk.score,
                    level: risk.level,
                    factors: risk.factors.slice(0, 5),
                    recommendations: risk.recommendations,
                    waterQualityScore: risk.waterQualityScore,
                    diseaseScore: risk.diseaseScore,
                    environmentalScore: risk.environmentalScore,
                    sanitationScore: risk.sanitationScore,
                    inputData: input,
                    trend: risk.trend,
                    createdAt: date,
                }).save();
            }
        }
        // Create active alerts for high-risk locations
        const highRiskLocations = Object.values(createdLocations).filter((l) => ['high', 'critical'].includes(l.currentRiskLevel));
        for (const loc of highRiskLocations.slice(0, 4)) {
            const riskInput = riskInputs[loc.name] || {};
            await new Alert_1.default({
                location: loc._id,
                type: 'risk_increase',
                severity: loc.currentRiskLevel,
                title: `⚠️ ${loc.currentRiskLevel === 'critical' ? '🔴 CRITICAL' : '🟠 HIGH'} Risk — ${loc.name}`,
                message: `Risk score has reached ${loc.currentRiskScore}/100. Multiple indicators show deteriorating water quality and increased disease reports.`,
                riskScore: loc.currentRiskScore,
                factors: [
                    `Turbidity: ${riskInput.turbidity || 'N/A'} NTU (above safe limit)`,
                    `Diarrhea cases: ${riskInput.diarrheaCases || 0} reported`,
                    `Heavy rainfall: ${riskInput.rainfall || 0}mm/day`,
                    `Sanitation score: ${riskInput.sanitationScore || 50}/100`,
                ],
                recommendations: [
                    'Issue immediate public health advisory',
                    'Deploy mobile medical teams',
                    'Distribute safe drinking water',
                    'Conduct water quality testing',
                ],
                status: 'active',
            }).save();
        }
        // Create sample health report and consultation
        const rongpurLoc = createdLocations['Rongpur'];
        if (rongpurLoc) {
            const report = await new HealthReport_1.default({
                reportedBy: workerUser._id,
                village: rongpurLoc._id,
                symptoms: ['diarrhea', 'vomiting', 'fever'],
                affectedCount: 18,
                severity: 'severe',
                duration: 3,
                notes: 'Multiple families in Rongpur village reporting severe diarrhea after consuming water from the village pond. Children under 5 most affected.',
                synced: true,
            }).save();
            await new Consultation_1.default({
                healthReport: report._id,
                requestedBy: workerUser._id,
                assignedDoctor: doctorUser._id,
                village: rongpurLoc._id,
                status: 'assigned',
                symptoms: ['diarrhea', 'vomiting', 'fever'],
                affectedCount: 18,
                severity: 'severe',
                villageRiskScore: rongpurLoc.currentRiskScore,
                villageRiskLevel: rongpurLoc.currentRiskLevel,
                notes: 'Urgent consultation needed. Multiple children showing signs of dehydration.',
                priority: 'urgent',
            }).save();
        }
        console.log('✅ Database seeded successfully!');
        console.log('📋 Demo credentials:');
        console.log('   Admin: admin@jalraksha.gov.in / admin123');
        console.log('   Doctor: doctor@jalraksha.gov.in / doctor123');
        console.log('   Health Worker: worker@jalraksha.gov.in / worker123');
        console.log('   Authority: authority@jalraksha.gov.in / auth123');
        console.log('   Community: user@jalraksha.gov.in / user123');
    }
    catch (err) {
        console.error('❌ Seed error:', err);
    }
}
