import { Router, Request, Response } from 'express';
import Alert from '../models/Alert';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status = 'active', severity, limit = 50 } = req.query;
    const filter: any = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    const alerts = await Alert.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('location', 'name type state district coordinates');
    res.json(alerts);
  } catch {
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

router.patch('/:id/acknowledge', async (req: Request, res: Response): Promise<void> => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { status: 'acknowledged' }, { new: true });
    res.json(alert);
  } catch {
    res.status(500).json({ error: 'Failed to acknowledge alert' });
  }
});

router.patch('/:id/resolve', async (req: Request, res: Response): Promise<void> => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );
    res.json(alert);
  } catch {
    res.status(500).json({ error: 'Failed to resolve alert' });
  }
});

export default router;
