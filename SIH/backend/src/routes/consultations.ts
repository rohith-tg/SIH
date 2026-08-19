import { Router, Request, Response } from 'express';
import Consultation from '../models/Consultation';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, doctorId } = req.query;
    const filter: any = {};
    if (status) filter.status = status;
    if (doctorId) filter.assignedDoctor = doctorId;
    const consultations = await Consultation.find(filter)
      .sort({ createdAt: -1 })
      .populate('requestedBy', 'name role phone')
      .populate('assignedDoctor', 'name role')
      .populate('village', 'name state district currentRiskScore currentRiskLevel')
      .populate('healthReport');
    res.json(consultations);
  } catch {
    res.status(500).json({ error: 'Failed to fetch consultations' });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const consultation = await new Consultation(req.body).save();
    res.status(201).json(consultation);
  } catch {
    res.status(500).json({ error: 'Failed to create consultation' });
  }
});

router.patch('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, doctorNotes, followUpDate, referralHospital, assignedDoctor } = req.body;
    const update: any = {};
    if (status) update.status = status;
    if (doctorNotes) update.doctorNotes = doctorNotes;
    if (followUpDate) update.followUpDate = followUpDate;
    if (referralHospital) update.referralHospital = referralHospital;
    if (assignedDoctor) update.assignedDoctor = assignedDoctor;
    const consultation = await Consultation.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('requestedBy', 'name role')
      .populate('assignedDoctor', 'name role')
      .populate('village', 'name state currentRiskScore currentRiskLevel');
    res.json(consultation);
  } catch {
    res.status(500).json({ error: 'Failed to update consultation' });
  }
});

export default router;
