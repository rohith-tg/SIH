import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'health_worker' | 'doctor' | 'village_authority' | 'community_user';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  assignedLocations: mongoose.Types.ObjectId[];
  phone?: string;
  createdAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'health_worker', 'doctor', 'village_authority', 'community_user'],
      default: 'community_user',
    },
    assignedLocations: [{ type: Schema.Types.ObjectId, ref: 'Location' }],
    phone: { type: String },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
