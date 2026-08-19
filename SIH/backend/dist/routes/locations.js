"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Location_1 = __importDefault(require("../models/Location"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Alert_1 = __importDefault(require("../models/Alert"));
const router = (0, express_1.Router)();
// GET all locations with filters
router.get('/', async (req, res) => {
    try {
        const { type, state, riskLevel, sortBy, search } = req.query;
        const filter = {};
        if (type)
            filter.type = type;
        if (state)
            filter.state = state;
        if (riskLevel)
            filter.currentRiskLevel = riskLevel;
        if (search)
            filter.name = { $regex: search, $options: 'i' };
        let sort = { currentRiskScore: -1 };
        if (sortBy === 'lowest')
            sort = { currentRiskScore: 1 };
        else if (sortBy === 'cases')
            sort = { totalCases: -1 };
        else if (sortBy === 'name')
            sort = { name: 1 };
        const locations = await Location_1.default.find(filter).sort(sort).populate('parent', 'name type');
        res.json(locations);
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch locations' });
    }
});
// GET top risk locations
router.get('/top-risk', async (_req, res) => {
    try {
        const highest = await Location_1.default.find({ type: { $in: ['city', 'district', 'village'] } })
            .sort({ currentRiskScore: -1 })
            .limit(5)
            .lean();
        const lowest = await Location_1.default.find({ type: { $in: ['city', 'district', 'village'] } })
            .sort({ currentRiskScore: 1 })
            .limit(5)
            .lean();
        res.json({ highest, lowest });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch top risk locations' });
    }
});
// GET single location detail
router.get('/:id', async (req, res) => {
    try {
        const location = await Location_1.default.findById(req.params.id).populate('parent', 'name type state');
        if (!location) {
            res.status(404).json({ error: 'Location not found' });
            return;
        }
        // Latest risk assessment
        const latestRisk = await RiskAssessment_1.default.findOne({ location: location._id }).sort({ createdAt: -1 });
        // Active alerts
        const activeAlerts = await Alert_1.default.find({ location: location._id, status: 'active' }).limit(3);
        // 7-day risk history
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const riskHistory = await RiskAssessment_1.default.find({ location: location._id, createdAt: { $gte: sevenDaysAgo } })
            .sort({ createdAt: 1 })
            .select('score level trend createdAt');
        res.json({ location, latestRisk, activeAlerts, riskHistory });
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to fetch location' });
    }
});
exports.default = router;
