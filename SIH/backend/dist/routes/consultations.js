"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Consultation_1 = __importDefault(require("../models/Consultation"));
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const { status, doctorId } = req.query;
        const filter = {};
        if (status)
            filter.status = status;
        if (doctorId)
            filter.assignedDoctor = doctorId;
        const consultations = await Consultation_1.default.find(filter)
            .sort({ createdAt: -1 })
            .populate('requestedBy', 'name role phone')
            .populate('assignedDoctor', 'name role')
            .populate('village', 'name state district currentRiskScore currentRiskLevel')
            .populate('healthReport');
        res.json(consultations);
    }
    catch {
        res.status(500).json({ error: 'Failed to fetch consultations' });
    }
});
router.post('/', async (req, res) => {
    try {
        const consultation = await new Consultation_1.default(req.body).save();
        res.status(201).json(consultation);
    }
    catch {
        res.status(500).json({ error: 'Failed to create consultation' });
    }
});
router.patch('/:id', async (req, res) => {
    try {
        const { status, doctorNotes, followUpDate, referralHospital, assignedDoctor } = req.body;
        const update = {};
        if (status)
            update.status = status;
        if (doctorNotes)
            update.doctorNotes = doctorNotes;
        if (followUpDate)
            update.followUpDate = followUpDate;
        if (referralHospital)
            update.referralHospital = referralHospital;
        if (assignedDoctor)
            update.assignedDoctor = assignedDoctor;
        const consultation = await Consultation_1.default.findByIdAndUpdate(req.params.id, update, { new: true })
            .populate('requestedBy', 'name role')
            .populate('assignedDoctor', 'name role')
            .populate('village', 'name state currentRiskScore currentRiskLevel');
        res.json(consultation);
    }
    catch {
        res.status(500).json({ error: 'Failed to update consultation' });
    }
});
exports.default = router;
