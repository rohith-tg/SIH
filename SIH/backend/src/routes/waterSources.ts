import { Router, Request, Response } from 'express';
import WaterSource from '../models/WaterSource';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { location, status } = req.query;
    const filter: any = {};
    if (location) filter.location = location;
    if (status) filter.status = status;
    const sources = await WaterSource.find(filter).populate('location', 'name type state');
    res.json(sources);
  } catch {
    res.status(500).json({ error: 'Failed to fetch water sources' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const source = await WaterSource.findById(req.params.id).populate('location', 'name type state coordinates');
    if (!source) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(source);
  } catch {
    res.status(500).json({ error: 'Failed to fetch water source' });
  }
});

router.post('/:id/reading', async (req: Request, res: Response): Promise<void> => {
  try {
    const { pH, turbidity, tds, temperature, coliformCount } = req.body;
    const status = turbidity > 20 || coliformCount > 50 ? 'unsafe' : turbidity > 10 ? 'moderate' : 'safe';
    const source = await WaterSource.findByIdAndUpdate(
      req.params.id,
      {
        latestReading: { pH, turbidity, tds, temperature, coliformCount, timestamp: new Date() },
        status,
        lastTested: new Date(),
      },
      { new: true }
    );
    res.json(source);
  } catch {
    res.status(500).json({ error: 'Failed to update reading' });
  }
});

export default router;
