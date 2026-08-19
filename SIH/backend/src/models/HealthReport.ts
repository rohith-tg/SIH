import mongoose, { Document, Schema } from 'mongoose';

export type Symptom = 'diarrhea' | 'vomiting' | 'fever' | 'cholera' | 'typhoid' | 'jaundice' | 'dysentery' | 'nausea' | 'abdominal_pain';
export type Severity = 'mild' | 'moderate' | 'severe' | 'critical';

export interface IHealthReport extends Document {
  reportedBy: mongoose.Types.ObjectId;
  village: mongoose.Types.ObjectId;
  waterSource?: mongoose.Types.ObjectId;
  symptoms: Symptom[];
  affectedCount: number;
  severity: Severity;
  duration: number; // days
  notes: string;
  coordinates?: { lat: number; lng: number };
  synced: boolean;
  createdAt: Date;
}

const HealthReportSchema = new Schema<IHealthReport>(
  {
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    village: { type: Schema.Types.ObjectId, ref: 'Location', required: true },
    waterSource: { type: Schema.Types.ObjectId, ref: 'WaterSource' },
    symptoms: [
      {
        type: String,
        enum: ['diarrhea', 'vomiting', 'fever', 'cholera', 'typhoid', 'jaundice', 'dysentery', 'nausea', 'abdominal_pain'],
      },
    ],
    affectedCount: { type: Number, required: true, min: 1 },
    severity: { type: String, enum: ['mild', 'moderate', 'severe', 'critical'], required: true },
    duration: { type: Number, default: 1 },
    notes: { type: String, default: '' },
    coordinates: { lat: Number, lng: Number },
    synced: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IHealthReport>('HealthReport', HealthReportSchema);
