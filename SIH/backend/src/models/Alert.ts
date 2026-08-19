import mongoose, { Document, Schema } from 'mongoose';

export type AlertSeverity = 'low' | 'moderate' | 'high' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type AlertType = 'risk_increase' | 'water_quality' | 'disease_outbreak' | 'flood' | 'system';

export interface IAlert extends Document {
  location: mongoose.Types.ObjectId;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  riskScore: number;
  factors: string[];
  recommendations: string[];
  status: AlertStatus;
  acknowledgedBy?: mongoose.Types.ObjectId;
  resolvedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  resolvedAt?: Date;
}

const AlertSchema = new Schema<IAlert>(
  {
    location: { type: Schema.Types.ObjectId, ref: 'Location', required: true },
    type: {
      type: String,
      enum: ['risk_increase', 'water_quality', 'disease_outbreak', 'flood', 'system'],
      required: true,
    },
    severity: { type: String, enum: ['low', 'moderate', 'high', 'critical'], required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    riskScore: { type: Number, default: 0 },
    factors: [String],
    recommendations: [String],
    status: { type: String, enum: ['active', 'acknowledged', 'resolved'], default: 'active' },
    acknowledgedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model<IAlert>('Alert', AlertSchema);
