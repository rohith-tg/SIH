import mongoose, { Document, Schema } from 'mongoose';

export type WaterSourceType = 'river' | 'well' | 'pond' | 'tap' | 'borehole' | 'spring' | 'lake';
export type WaterSourceStatus = 'safe' | 'moderate' | 'unsafe' | 'untested';

export interface IWaterSource extends Document {
  name: string;
  type: WaterSourceType;
  location: mongoose.Types.ObjectId;
  coordinates: { lat: number; lng: number };
  status: WaterSourceStatus;
  lastTested: Date;
  servedPopulation: number;
  latestReading?: {
    pH: number;
    turbidity: number;
    tds: number;
    temperature: number;
    coliformCount: number;
    timestamp: Date;
  };
  createdAt: Date;
}

const WaterSourceSchema = new Schema<IWaterSource>(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['river', 'well', 'pond', 'tap', 'borehole', 'spring', 'lake'],
      required: true,
    },
    location: { type: Schema.Types.ObjectId, ref: 'Location', required: true },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['safe', 'moderate', 'unsafe', 'untested'],
      default: 'untested',
    },
    lastTested: { type: Date },
    servedPopulation: { type: Number, default: 0 },
    latestReading: {
      pH: Number,
      turbidity: Number,
      tds: Number,
      temperature: Number,
      coliformCount: Number,
      timestamp: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IWaterSource>('WaterSource', WaterSourceSchema);
