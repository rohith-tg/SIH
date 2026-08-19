import mongoose, { Document, Schema } from 'mongoose';

export type LocationType = 'state' | 'district' | 'city' | 'village';
export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface ILocation extends Document {
  name: string;
  type: LocationType;
  parent?: mongoose.Types.ObjectId;
  state: string;
  district?: string;
  coordinates: { lat: number; lng: number };
  population: number;
  currentRiskScore: number;
  currentRiskLevel: RiskLevel;
  totalCases: number;
  activeCases: number;
  lastUpdated: Date;
  createdAt: Date;
}

const LocationSchema = new Schema<ILocation>(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ['state', 'district', 'city', 'village'], required: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Location' },
    state: { type: String, required: true },
    district: { type: String },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    population: { type: Number, default: 0 },
    currentRiskScore: { type: Number, default: 0, min: 0, max: 100 },
    currentRiskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      default: 'low',
    },
    totalCases: { type: Number, default: 0 },
    activeCases: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<ILocation>('Location', LocationSchema);
