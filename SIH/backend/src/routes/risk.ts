import { Router, Request, Response } from 'express';
import RiskAssessment from '../models/RiskAssessment';

const router = Router();

router.get('/:locationId/latest', async (req: Request, res: Response): Promise<void> => {
  try {
    const risk = await RiskAssessment.findOne({ location: req.params.locationId })
      .sort({ createdAt: -1 })
      .populate('location', 'name type state district');
    if (!risk) { res.status(404).json({ error: 'No risk assessment found' }); return; }
    res.json(risk);
  } catch {
    res.status(500).json({ error: 'Failed to fetch risk assessment' });
  }
});

router.get('/:locationId/history', async (req: Request, res: Response): Promise<void> => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000);
    const history = await RiskAssessment.find({
      location: req.params.locationId,
      createdAt: { $gte: since },
    }).sort({ createdAt: 1 }).select('score level trend createdAt factors');
    res.json(history);
  } catch {
    res.status(500).json({ error: 'Failed to fetch risk history' });
  }
});

export default router;
