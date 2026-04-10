import mongoose from 'mongoose';

const memoryProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: 'default'
    },
    displayName: {
      type: String,
      default: 'Operator'
    },
    preferences: {
      communicationStyle: {
        type: String,
        default: 'Concise and helpful'
      },
      goals: {
        type: String,
        default: ''
      },
      notes: {
        type: String,
        default: ''
      }
    }
  },
  {
    timestamps: true
  }
);

memoryProfileSchema.index({ userId: 1 }, { unique: true });

export const MemoryProfile = mongoose.model('MemoryProfile', memoryProfileSchema);
