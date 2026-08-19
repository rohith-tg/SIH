import { Router, Request, Response } from 'express';
import Location from '../models/Location';
import Alert from '../models/Alert';
import HealthReport from '../models/HealthReport';
import WaterSource from '../models/WaterSource';
import Consultation from '../models/Consultation';
import RiskAssessment from '../models/RiskAssessment';

const router = Router();

router.get('/stats', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalLocations,
      criticalLocations,
      activeAlerts,
      waterSources,
      totalCases,
      pendingConsultations,
    ] = await Promise.all([
      Location.countDocuments({ type: { $in: ['city', 'district', 'village'] } }),
      Location.countDocuments({ currentRiskLevel: 'critical' }),
      Alert.countDocuments({ status: 'active' }),
      WaterSource.countDocuments(),
      HealthReport.aggregate([{ $group: { _id: null, total: { $sum: '$affectedCount' } } }]),
      Consultation.countDocuments({ status: 'pending' }),
    ]);

    // Risk distribution
    const [low, moderate, high, critical] = await Promise.all([
      Location.countDocuments({ currentRiskLevel: 'low', type: { $in: ['city', 'district', 'village'] } }),
      Location.countDocuments({ currentRiskLevel: 'moderate', type: { $in: ['city', 'district', 'village'] } }),
      Location.countDocuments({ currentRiskLevel: 'high', type: { $in: ['city', 'district', 'village'] } }),
      Location.countDocuments({ currentRiskLevel: 'critical', type: { $in: ['city', 'district', 'village'] } }),
    ]);

    // 7-day trend (average risk score per day across all locations)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const riskTrend = await RiskAssessment.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          avgScore: { $avg: '$score' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Recent alerts
    const recentAlerts = await Alert.find({ status: 'active' })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('location', 'name type state');

    // Water source status distribution
    const waterStatus = await WaterSource.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Top 5 highest risk locations
    const topRisk = await Location.find({ type: { $in: ['city', 'district', 'village'] } })
      .sort({ currentRiskScore: -1 })
      .limit(5)
      .select('name type state district currentRiskScore currentRiskLevel totalCases population');

    // Top 5 lowest risk locations
    const lowestRisk = await Location.find({ type: { $in: ['city', 'district', 'village'] } })
      .sort({ currentRiskScore: 1 })
      .limit(5)
      .select('name type state district currentRiskScore currentRiskLevel totalCases population');

    res.json({
      summary: {
        totalLocations,
        criticalLocations,
        activeAlerts,
        waterSources,
        totalCases: totalCases[0]?.total || 0,
        pendingConsultations,
      },
      riskDistribution: { low, moderate, high, critical },
      riskTrend,
      recentAlerts,
      waterStatus: waterStatus.reduce((acc: any, s) => { acc[s._id] = s.count; return acc; }, {}),
      topRisk,
      lowestRisk,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

export default router;
