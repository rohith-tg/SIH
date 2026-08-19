import mongoose, { Document, Schema } from 'mongoose';

export type ConsultationStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'referred';

export interface IConsultation extends Document {
  healthReport: mongoose.Types.ObjectId;
  requestedBy: mongoose.Types.ObjectId;
  assignedDoctor?: mongoose.Types.ObjectId;
  village: mongoose.Types.ObjectId;
  status: ConsultationStatus;
  symptoms: string[];
  affectedCount: number;
  severity: string;
  villageRiskScore: number;
  villageRiskLevel: string;
  notes: string;
  doctorNotes?: string;
  followUpDate?: Date;
  referralHospital?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: Date;
  updatedAt: Date;
}

const ConsultationSchema = new Schema<IConsultation>(
  {
    healthReport: { type: Schema.Types.ObjectId, ref: 'HealthReport', required: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedDoctor: { type: Schema.Types.ObjectId, ref: 'User' },
    village: { type: Schema.Types.ObjectId, ref: 'Location', required: true },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in_progress', 'completed', 'referred'],
      default: 'pending',
    },
    symptoms: [String],
    affectedCount: { type: Number, default: 1 },
    severity: { type: String, default: 'moderate' },
    villageRiskScore: { type: Number, default: 0 },
    villageRiskLevel: { type: String, default: 'low' },
    notes: { type: String, default: '' },
    doctorNotes: { type: String },
    followUpDate: { type: Date },
    referralHospital: { type: String },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
  },
  { timestamps: true }
);

export default mongoose.model<IConsultation>('Consultation', ConsultationSchema);
