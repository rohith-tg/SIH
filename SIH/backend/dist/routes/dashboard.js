"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Location_1 = __importDefault(require("../models/Location"));
const Alert_1 = __importDefault(require("../models/Alert"));
const HealthReport_1 = __importDefault(require("../models/HealthReport"));
const WaterSource_1 = __importDefault(require("../models/WaterSource"));
const Consultation_1 = __importDefault(require("../models/Consultation"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const router = (0, express_1.Router)();
router.get('/stats', async (_req, res) => {
    try {
        const [totalLocations, criticalLocations, activeAlerts, waterSources, totalCases, pendingConsultations,] = await Promise.all([
            Location_1.default.countDocuments({ type: { $in: ['city', 'district', 'village'] } }),
            Location_1.default.countDocuments({ currentRiskLevel: 'critical' }),
            Alert_1.default.countDocuments({ status: 'active' }),
            WaterSource_1.default.countDocuments(),
            HealthReport_1.default.aggregate([{ $group: { _id: null, total: { $sum: '$affectedCount' } } }]),
            Consultation_1.default.countDocuments({ status: 'pending' }),
        ]);
        // Risk distribution
        const [low, moderate, high, critical] = await Promise.all([
            Location_1.default.countDocuments({ currentRiskLevel: 'low', type: { $in: ['city', 'district', 'village'] } }),
            Location_1.default.countDocuments({ currentRiskLevel: 'moderate', type: { $in: ['city', 'district', 'village'] } }),
            Location_1.default.countDocuments({ currentRiskLevel: 'high', type: { $in: ['city', 'district', 'village'] } }),
            Location_1.default.countDocuments({ currentRiskLevel: 'critical', type: { $in: ['city', 'district', 'village'] } }),
        ]);
        // 7-day trend (average risk score per day across all locations)
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const riskTrend = await RiskAssessment_1.default.aggregate([
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    avgScore: { $avg: '$score' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        // Recent alerts
        const recentAlerts = await Alert_1.default.find({ status: 'active' })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('location', 'name type state');
        // Water source status distribution
        const waterStatus = await WaterSource_1.default.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);
        // Top 5 highest risk locations
        const topRisk = await Location_1.default.find({ type: { $in: ['city', 'district', 'village'] } })
            .sort({ currentRiskScore: -1 })
            .limit(5)
            .select('name type state district currentRiskScore currentRiskLevel totalCases population');
        // Top 5 lowest risk locations
        const lowestRisk = await Location_1.default.find({ type: { $in: ['city', 'district', 'village'] } })
            .sort({ currentRiskScore: 1 })
            .limit(5)
            .select('name type state district currentRiskScore currentRiskLevel totalCases population');
        res.json({
            summary: {
                totalLocations,
                criticalLocations,
                activeAlerts,
                waterSources,
                totalCases: totalCases[0]?.total || 0,
                pendingConsultations,
            },
            riskDistribution: { low, moderate, high, critical },
            riskTrend,
            recentAlerts,
            waterStatus: waterStatus.reduce((acc, s) => { acc[s._id] = s.count; return acc; }, {}),
            topRisk,
            lowestRisk,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});
exports.default = router;
