import mongoose from 'mongoose';
import { TASK_DIFFICULTY, SUPPORTED_LANGUAGES, DEFAULT_XP_REWARD } from '../config/constants.js';

/**
 * Task Model Schema
 * Represents coding challenges/tasks
 */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      enum: SUPPORTED_LANGUAGES,
      lowercase: true,
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: Object.values(TASK_DIFFICULTY),
      lowercase: true,
    },
    starterCode: {
      type: String,
      default: '',
    },
    testCases: {
      type: [
        {
          input: {
            type: String,
            required: true,
          },
          expectedOutput: {
            type: String,
            required: true,
          },
          description: {
            type: String,
            default: '',
          },
        },
      ],
      default: [],
      validate: {
        validator: function (testCases) {
          return testCases.length > 0;
        },
        message: 'At least one test case is required',
      },
    },
    xpReward: {
      type: Number,
      default: DEFAULT_XP_REWARD,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for performance
taskSchema.index({ language: 1, difficulty: 1 });
taskSchema.index({ isActive: 1 });
taskSchema.index({ createdAt: -1 });

// Virtual for task difficulty multiplier
taskSchema.virtual('difficultyMultiplier').get(function () {
  const multipliers = {
    [TASK_DIFFICULTY.EASY]: 1.0,
    [TASK_DIFFICULTY.MEDIUM]: 1.5,
    [TASK_DIFFICULTY.HARD]: 2.0,
  };
  return multipliers[this.difficulty] || 1.0;
});

// Method to get adjusted XP reward based on difficulty
taskSchema.methods.getAdjustedXPReward = function () {
  return Math.round(this.xpReward * this.difficultyMultiplier);
};

const Task = mongoose.model('Task', taskSchema);

export default Task;

