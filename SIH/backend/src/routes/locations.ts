import { Router, Request, Response } from 'express';
import Location from '../models/Location';
import RiskAssessment from '../models/RiskAssessment';
import Alert from '../models/Alert';

const router = Router();

// GET all locations with filters
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { type, state, riskLevel, sortBy, search } = req.query;
    const filter: any = {};
    if (type) filter.type = type;
    if (state) filter.state = state;
    if (riskLevel) filter.currentRiskLevel = riskLevel;
    if (search) filter.name = { $regex: search, $options: 'i' };

    let sort: any = { currentRiskScore: -1 };
    if (sortBy === 'lowest') sort = { currentRiskScore: 1 };
    else if (sortBy === 'cases') sort = { totalCases: -1 };
    else if (sortBy === 'name') sort = { name: 1 };

    const locations = await Location.find(filter).sort(sort).populate('parent', 'name type');
    res.json(locations);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// GET top risk locations
router.get('/top-risk', async (_req: Request, res: Response): Promise<void> => {
  try {
    const highest = await Location.find({ type: { $in: ['city', 'district', 'village'] } })
      .sort({ currentRiskScore: -1 })
      .limit(5)
      .lean();

    const lowest = await Location.find({ type: { $in: ['city', 'district', 'village'] } })
      .sort({ currentRiskScore: 1 })
      .limit(5)
      .lean();

    res.json({ highest, lowest });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top risk locations' });
  }
});

// GET single location detail
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const location = await Location.findById(req.params.id).populate('parent', 'name type state');
    if (!location) { res.status(404).json({ error: 'Location not found' }); return; }

    // Latest risk assessment
    const latestRisk = await RiskAssessment.findOne({ location: location._id }).sort({ createdAt: -1 });

    // Active alerts
    const activeAlerts = await Alert.find({ location: location._id, status: 'active' }).limit(3);

    // 7-day risk history
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const riskHistory = await RiskAssessment.find({ location: location._id, createdAt: { $gte: sevenDaysAgo } })
      .sort({ createdAt: 1 })
      .select('score level trend createdAt');

    res.json({ location, latestRisk, activeAlerts, riskHistory });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch location' });
  }
});

export default router;
