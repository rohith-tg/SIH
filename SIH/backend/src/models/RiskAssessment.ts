import mongoose, { Document, Schema } from 'mongoose';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface IRiskFactor {
  key: string;
  label: string;
  value: number | string;
  contribution: number;
  description: string;
}

export interface IRiskAssessment extends Document {
  location: mongoose.Types.ObjectId;
  score: number;
  level: RiskLevel;
  factors: IRiskFactor[];
  recommendations: string[];
  waterQualityScore: number;
  diseaseScore: number;
  environmentalScore: number;
  sanitationScore: number;
  inputData: {
    pH?: number;
    turbidity?: number;
    tds?: number;
    temperature?: number;
    rainfall?: number;
    floodCondition?: boolean;
    diarrheaCases?: number;
    vomitingCases?: number;
    feverCases?: number;
    sanitationScore?: number;
    historicalAvg?: number;
  };
  trend: 'improving' | 'stable' | 'worsening' | 'rapidly_worsening';
  createdAt: Date;
}

const RiskAssessmentSchema = new Schema<IRiskAssessment>(
  {
    location: { type: Schema.Types.ObjectId, ref: 'Location', required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    level: { type: String, enum: ['low', 'moderate', 'high', 'critical'], required: true },
    factors: [
      {
        key: String,
        label: String,
        value: Schema.Types.Mixed,
        contribution: Number,
        description: String,
      },
    ],
    recommendations: [String],
    waterQualityScore: { type: Number, default: 0 },
    diseaseScore: { type: Number, default: 0 },
    environmentalScore: { type: Number, default: 0 },
    sanitationScore: { type: Number, default: 0 },
    inputData: {
      pH: Number,
      turbidity: Number,
      tds: Number,
      temperature: Number,
      rainfall: Number,
      floodCondition: Boolean,
      diarrheaCases: Number,
      vomitingCases: Number,
      feverCases: Number,
      sanitationScore: Number,
      historicalAvg: Number,
    },
    trend: {
      type: String,
      enum: ['improving', 'stable', 'worsening', 'rapidly_worsening'],
      default: 'stable',
    },
  },
  { timestamps: true }
);

RiskAssessmentSchema.index({ location: 1, createdAt: -1 });

export default mongoose.model<IRiskAssessment>('RiskAssessment', RiskAssessmentSchema);
