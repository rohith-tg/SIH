"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const router = (0, express_1.Router)();
router.get('/:locationId/latest', async (req, res) => {
    try {
        const risk = await RiskAssessment_1.default.findOne({ location: req.params.locationId })
            .sort({ createdAt: -1 })
            .populate('location', 'name type state district');
        if (!risk) {
            res.status(404).json({ error: 'No risk assessment found' });
            return;
        }
        res.json(risk);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch risk assessment' });
    }
});
router.get('/:locationId/history', async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);
        const history = await RiskAssessment_1.default.find({
            location: req.params.locationId,
            createdAt: { $gte: since },
        }).sort({ createdAt: 1 }).select('score level trend createdAt factors');
        res.json(history);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch risk history' });
    }
});
exports.default = router;
