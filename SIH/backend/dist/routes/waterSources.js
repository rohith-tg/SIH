"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const WaterSource_1 = __importDefault(require("../models/WaterSource"));
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const { location, status } = req.query;
        const filter = {};
        if (location)
            filter.location = location;
        if (status)
            filter.status = status;
        const sources = await WaterSource_1.default.find(filter).populate('location', 'name type state');
        res.json(sources);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch water sources' });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const source = await WaterSource_1.default.findById(req.params.id).populate('location', 'name type state coordinates');
        if (!source) {
            res.status(404).json({ error: 'Not found' });
            return;
        }
        res.json(source);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch water source' });
    }
});
router.post('/:id/reading', async (req, res) => {
    try {
        const { pH, turbidity, tds, temperature, coliformCount } = req.body;
        const status = turbidity > 20 || coliformCount > 50 ? 'unsafe' : turbidity > 10 ? 'moderate' : 'safe';
        const source = await WaterSource_1.default.findByIdAndUpdate(req.params.id, {
            latestReading: { pH, turbidity, tds, temperature, coliformCount, timestamp: new Date() },
            status,
            lastTested: new Date(),
        }, { new: true });
        res.json(source);
    }
    catch {
        res.status(500).json({ error: 'Failed to update reading' });
    }
});
exports.default = router;
