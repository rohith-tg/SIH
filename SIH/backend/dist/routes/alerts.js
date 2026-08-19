"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Alert_1 = __importDefault(require("../models/Alert"));
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const { status = 'active', severity, limit = 50 } = req.query;
        const filter = {};
        if (status)
            filter.status = status;
        if (severity)
            filter.severity = severity;
        const alerts = await Alert_1.default.find(filter)
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .populate('location', 'name type state district coordinates');
        res.json(alerts);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});
router.patch('/:id/acknowledge', async (req, res) => {
    try {
        const alert = await Alert_1.default.findByIdAndUpdate(req.params.id, { status: 'acknowledged' }, { new: true });
        res.json(alert);
    }
    catch {
        res.status(500).json({ error: 'Failed to acknowledge alert' });
    }
});
router.patch('/:id/resolve', async (req, res) => {
    try {
        const alert = await Alert_1.default.findByIdAndUpdate(req.params.id, { status: 'resolved', resolvedAt: new Date() }, { new: true });
        res.json(alert);
    }
    catch {
        res.status(500).json({ error: 'Failed to resolve alert' });
    }
});
exports.default = router;
