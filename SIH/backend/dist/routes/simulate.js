"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Location_1 = __importDefault(require("../models/Location"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Alert_1 = __importDefault(require("../models/Alert"));
const HealthReport_1 = __importDefault(require("../models/HealthReport"));
const Consultation_1 = __importDefault(require("../models/Consultation"));
const User_1 = __importDefault(require("../models/User"));
const riskEngine_1 = require("../ai/riskEngine");
const router = (0, express_1.Router)();
// Simulation state (in-memory for demo)
let simulationState = {
    running: false,
    step: 0,
    totalSteps: 9,
    steps: [],
    locationId: null,
    startedAt: null,
};
function initSteps() {
    return [
        { step: 1, title: '✅ Normal State', description: 'Rongpur village — baseline monitoring. Risk score: 22/100 (LOW)', riskScore: 22, status: 'pending' },
        { step: 2, title: '🌧️ Heavy Rainfall Detected', description: '95mm rainfall in last 24 hours — Environmental risk score increases', riskScore: 35, status: 'pending' },
        { step: 3, title: '💧 Water Quality Drops', description: 'Turbidity spikes to 42 NTU (safe: <4). TDS rises to 780 mg/L. Pond contaminated.', riskScore: 52, status: 'pending' },
        { step: 4, title: '🤒 Disease Reports Incoming', description: '18 diarrhea, 12 vomiting, 22 fever cases reported by health worker', riskScore: 68, status: 'pending' },
        { step: 5, title: '🧠 AI Pattern Detection', description: 'AI detects correlated spike: rainfall + turbidity + diarrhea = water-borne outbreak pattern', riskScore: 78, status: 'pending' },
        { step: 6, title: '📈 Risk Score: CRITICAL', description: 'Risk jumps to 86/100 — CRITICAL. Map turns RED for Rongpur.', riskScore: 86, status: 'pending' },
        { step: 7, title: '🚨 Alert Generated', description: '🔴 CRITICAL Alert issued for Rongpur. Recommendations sent to district health office.', riskScore: 86, status: 'pending' },
        { step: 8, title: '👩‍⚕️ Health Worker Notified', description: 'Rahul Bora (Health Worker) receives urgent notification. Consultation request created.', riskScore: 86, status: 'pending' },
        { step: 9, title: '🩺 Doctor Consultation', description: 'Dr. Priya Sharma reviews case. ORS distribution and emergency water supply initiated.', riskScore: 86, status: 'pending' },
    ];
}
router.post('/start', async (_req, res) => {
    try {
        if (simulationState.running) {
            res.json({ message: 'Simulation already running', state: simulationState });
            return;
        }
        const rongpur = await Location_1.default.findOne({ name: 'Rongpur' });
        if (!rongpur) {
            res.status(404).json({ error: 'Rongpur location not found in database' });
            return;
        }
        simulationState = {
            running: true,
            step: 0,
            totalSteps: 9,
            steps: initSteps(),
            locationId: rongpur._id.toString(),
            startedAt: new Date(),
        };
        res.json({ message: 'Simulation started', locationId: rongpur._id, state: simulationState });
        // Run simulation asynchronously
        runSimulation(rongpur).catch(console.error);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to start simulation' });
    }
});
router.get('/status', (_req, res) => {
    res.json(simulationState);
});
router.post('/reset', async (_req, res) => {
    try {
        const rongpur = await Location_1.default.findOne({ name: 'Rongpur' });
        if (rongpur) {
            await Location_1.default.findByIdAndUpdate(rongpur._id, {
                currentRiskScore: 22,
                currentRiskLevel: 'low',
                activeCases: 0,
            });
            await Alert_1.default.deleteMany({ location: rongpur._id, type: 'risk_increase' });
        }
        simulationState = { running: false, step: 0, totalSteps: 9, steps: [], locationId: null, startedAt: null };
        res.json({ message: 'Simulation reset' });
    }
    catch {
        res.status(500).json({ error: 'Reset failed' });
    }
});
async function runSimulation(rongpur) {
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const steps = simulationState.steps;
    const advanceStep = async (index, riskScore, riskLevel, extraWork) => {
        steps[index].status = 'running';
        simulationState.step = index + 1;
        await delay(2500);
        if (extraWork)
            await extraWork();
        steps[index].status = 'done';
        await delay(500);
    };
    // Step 1 — Normal state
    await advanceStep(0, 22, 'low', async () => {
        await Location_1.default.findByIdAndUpdate(rongpur._id, { currentRiskScore: 22, currentRiskLevel: 'low', activeCases: 0 });
        await new RiskAssessment_1.default({ location: rongpur._id, score: 22, level: 'low', factors: [], recommendations: ['Continue routine monitoring'], waterQualityScore: 5, diseaseScore: 0, environmentalScore: 5, sanitationScore: 8, inputData: { pH: 7.1, turbidity: 3, tds: 280, sanitationScore: 72 }, trend: 'stable' }).save();
    });
    // Step 2 — Heavy rainfall
    await advanceStep(1, 35, 'moderate', async () => {
        await new RiskAssessment_1.default({ location: rongpur._id, score: 35, level: 'moderate', factors: [{ key: 'rainfall', label: 'Rainfall', value: '95 mm/day', contribution: 9, description: 'Heavy rainfall 95mm/day — runoff contaminating water sources', severity: 'danger' }], recommendations: ['Monitor water sources closely'], waterQualityScore: 5, diseaseScore: 0, environmentalScore: 15, sanitationScore: 8, inputData: { pH: 7.1, turbidity: 5, tds: 340, rainfall: 95, sanitationScore: 72 }, trend: 'worsening' }).save();
        await Location_1.default.findByIdAndUpdate(rongpur._id, { currentRiskScore: 35, currentRiskLevel: 'moderate' });
    });
    // Step 3 — Water quality drops
    await advanceStep(2, 52, 'high', async () => {
        const risk = (0, riskEngine_1.calculateRisk)({ pH: 5.8, turbidity: 42, tds: 780, coliformCount: 280, rainfall: 95, sanitationScore: 28, totalPopulation: 3450, previousScore: 35 });
        await new RiskAssessment_1.default({ location: rongpur._id, score: 52, level: 'high', factors: risk.factors.slice(0, 5), recommendations: risk.recommendations, waterQualityScore: risk.waterQualityScore, diseaseScore: risk.diseaseScore, environmentalScore: risk.environmentalScore, sanitationScore: risk.sanitationScore, inputData: { pH: 5.8, turbidity: 42, tds: 780, coliformCount: 280, rainfall: 95, sanitationScore: 28 }, trend: 'rapidly_worsening' }).save();
        await Location_1.default.findByIdAndUpdate(rongpur._id, { currentRiskScore: 52, currentRiskLevel: 'high' });
    });
    // Step 4 — Disease reports
    await advanceStep(3, 68, 'high', async () => {
        const worker = await User_1.default.findOne({ role: 'health_worker' });
        if (worker) {
            await new HealthReport_1.default({ reportedBy: worker._id, village: rongpur._id, symptoms: ['diarrhea', 'vomiting', 'fever'], affectedCount: 18, severity: 'severe', duration: 2, notes: 'Simulation: Multiple families reporting illness after drinking pond water', synced: true }).save();
            await Location_1.default.findByIdAndUpdate(rongpur._id, { activeCases: 18, currentRiskScore: 68, currentRiskLevel: 'high' });
        }
    });
    // Step 5 — AI pattern detection
    await advanceStep(4, 78, 'high', async () => {
        const riskResult = (0, riskEngine_1.calculateRisk)({ pH: 5.8, turbidity: 42, tds: 780, coliformCount: 280, diarrheaCases: 18, vomitingCases: 12, feverCases: 22, rainfall: 95, sanitationScore: 28, totalPopulation: 3450, previousScore: 68 });
        await new RiskAssessment_1.default({ location: rongpur._id, score: 78, level: 'high', factors: riskResult.factors, recommendations: riskResult.recommendations, waterQualityScore: riskResult.waterQualityScore, diseaseScore: riskResult.diseaseScore, environmentalScore: riskResult.environmentalScore, sanitationScore: riskResult.sanitationScore, inputData: { pH: 5.8, turbidity: 42, tds: 780, diarrheaCases: 18, vomitingCases: 12, feverCases: 22, rainfall: 95, sanitationScore: 28 }, trend: 'rapidly_worsening' }).save();
    });
    // Step 6 — CRITICAL risk
    await advanceStep(5, 86, 'critical', async () => {
        const riskResult = (0, riskEngine_1.calculateRisk)({ pH: 5.8, turbidity: 42, tds: 780, coliformCount: 280, diarrheaCases: 18, vomitingCases: 12, feverCases: 22, rainfall: 95, floodCondition: false, sanitationScore: 28, totalPopulation: 3450, previousScore: 78 });
        await new RiskAssessment_1.default({ location: rongpur._id, score: 86, level: 'critical', factors: riskResult.factors, recommendations: riskResult.recommendations, waterQualityScore: riskResult.waterQualityScore, diseaseScore: riskResult.diseaseScore, environmentalScore: riskResult.environmentalScore, sanitationScore: riskResult.sanitationScore, inputData: riskResult, trend: 'rapidly_worsening' }).save();
        await Location_1.default.findByIdAndUpdate(rongpur._id, { currentRiskScore: 86, currentRiskLevel: 'critical' });
    });
    // Step 7 — Alert generated
    await advanceStep(6, 86, 'critical', async () => {
        await Alert_1.default.deleteMany({ location: rongpur._id, status: 'active', type: 'risk_increase' });
        await new Alert_1.default({
            location: rongpur._id,
            type: 'risk_increase',
            severity: 'critical',
            title: '🔴 CRITICAL ALERT — Rongpur Village',
            message: 'Risk score reached 86/100. Suspected water-borne disease outbreak. Immediate intervention required.',
            riskScore: 86,
            factors: ['Turbidity 42 NTU — 10x safe limit', 'Coliform count: 280 CFU/100ml', '18 diarrhea + 12 vomiting cases in 48 hours', 'Heavy rainfall 95mm/day contaminating open sources', 'Sanitation score: 28/100 — very poor'],
            recommendations: ['Issue immediate public health advisory', 'Deploy mobile medical teams to Rongpur', 'Distribute ORS and safe drinking water', 'Close village pond immediately', 'Conduct emergency water testing'],
            status: 'active',
        }).save();
    });
    // Step 8 — Health worker notified
    await advanceStep(7, 86, 'critical');
    // Step 9 — Doctor consultation
    await advanceStep(8, 86, 'critical', async () => {
        const worker = await User_1.default.findOne({ role: 'health_worker' });
        const doctor = await User_1.default.findOne({ role: 'doctor' });
        const report = await HealthReport_1.default.findOne({ village: rongpur._id }).sort({ createdAt: -1 });
        if (worker && doctor && report) {
            await new Consultation_1.default({
                healthReport: report._id,
                requestedBy: worker._id,
                assignedDoctor: doctor._id,
                village: rongpur._id,
                status: 'assigned',
                symptoms: ['diarrhea', 'vomiting', 'fever'],
                affectedCount: 18,
                severity: 'severe',
                villageRiskScore: 86,
                villageRiskLevel: 'critical',
                notes: 'SIMULATION: Emergency consultation — suspected water-borne outbreak in Rongpur. 18 adults and children affected. Most require ORS. 3 cases may need hospital referral.',
                priority: 'urgent',
            }).save();
        }
    });
    simulationState.running = false;
    simulationState.step = 9;
}
exports.default = router;
