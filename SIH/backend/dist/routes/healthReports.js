"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const HealthReport_1 = __importDefault(require("../models/HealthReport"));
const Location_1 = __importDefault(require("../models/Location"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Alert_1 = __importDefault(require("../models/Alert"));
const riskEngine_1 = require("../ai/riskEngine");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const { village, severity, limit = 50 } = req.query;
        const filter = {};
        if (village)
            filter.village = village;
        if (severity)
            filter.severity = severity;
        const reports = await HealthReport_1.default.find(filter)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .populate('village', 'name state district')
            .populate('reportedBy', 'name role');
        res.json(reports);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});
router.post('/', async (req, res) => {
    try {
        const { village, symptoms, affectedCount, severity, waterSource, duration, notes, reportedBy } = req.body;
        const report = await new HealthReport_1.default({
            reportedBy,
            village,
            waterSource,
            symptoms,
            affectedCount,
            severity,
            duration,
            notes,
            synced: true,
        }).save();
        // Trigger risk recalculation for this location
        const loc = await Location_1.default.findById(village);
        if (loc) {
            // Get symptom counts
            const recentReports = await HealthReport_1.default.find({
                village,
                createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            });
            const diarrheaCases = recentReports.filter(r => r.symptoms.includes('diarrhea')).reduce((sum, r) => sum + r.affectedCount, 0);
            const vomitingCases = recentReports.filter(r => r.symptoms.includes('vomiting')).reduce((sum, r) => sum + r.affectedCount, 0);
            const feverCases = recentReports.filter(r => r.symptoms.includes('fever')).reduce((sum, r) => sum + r.affectedCount, 0);
            const prevAssessment = await RiskAssessment_1.default.findOne({ location: village }).sort({ createdAt: -1 });
            const riskResult = (0, riskEngine_1.calculateRisk)({
                pH: prevAssessment?.inputData?.pH || 7.0,
                turbidity: prevAssessment?.inputData?.turbidity || 5,
                tds: prevAssessment?.inputData?.tds || 350,
                diarrheaCases,
                vomitingCases,
                feverCases,
                sanitationScore: prevAssessment?.inputData?.sanitationScore || 60,
                totalPopulation: loc.population,
                previousScore: prevAssessment?.score,
            });
            const newAssessment = await new RiskAssessment_1.default({
                location: village,
                score: riskResult.score,
                level: riskResult.level,
                factors: riskResult.factors,
                recommendations: riskResult.recommendations,
                waterQualityScore: riskResult.waterQualityScore,
                diseaseScore: riskResult.diseaseScore,
                environmentalScore: riskResult.environmentalScore,
                sanitationScore: riskResult.sanitationScore,
                inputData: { diarrheaCases, vomitingCases, feverCases, totalPopulation: loc.population },
                trend: riskResult.trend,
            }).save();
            await Location_1.default.findByIdAndUpdate(village, {
                currentRiskScore: riskResult.score,
                currentRiskLevel: riskResult.level,
                activeCases: diarrheaCases,
                totalCases: loc.totalCases + affectedCount,
                lastUpdated: new Date(),
            });
            // Generate alert if high risk
            if (riskResult.level === 'high' || riskResult.level === 'critical') {
                const existingAlert = await Alert_1.default.findOne({ location: village, status: 'active', type: 'risk_increase' });
                if (!existingAlert) {
                    await new Alert_1.default({
                        location: village,
                        type: 'risk_increase',
                        severity: riskResult.level,
                        title: `⚠️ Risk Alert — ${loc.name}`,
                        message: `Risk score reached ${riskResult.score}/100 after new health reports`,
                        riskScore: riskResult.score,
                        factors: riskResult.factors.slice(0, 4).map(f => f.description),
                        recommendations: riskResult.recommendations.slice(0, 3),
                        status: 'active',
                    }).save();
                }
            }
        }
        res.status(201).json(report);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create report' });
    }
});
exports.default = router;
