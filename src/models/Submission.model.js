import mongoose from 'mongoose';
import { SUPPORTED_LANGUAGES } from '../config/constants.js';

/**
 * Submission Model Schema
 * Represents user code submissions with reviews
 */
const submissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: [true, 'Task ID is required'],
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Code is required'],
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      enum: SUPPORTED_LANGUAGES,
      lowercase: true,
    },
    review: {
      score: {
        type: Number,
        min: 0,
        max: 100,
      },
      breakdown: {
        readability: {
          type: Number,
          min: 0,
          max: 100,
        },
        optimization: {
          type: Number,
          min: 0,
          max: 100,
        },
        cleanliness: {
          type: Number,
          min: 0,
          max: 100,
        },
        logic: {
          type: Number,
          min: 0,
          max: 100,
        },
      },
      strengths: {
        type: [String],
        default: [],
      },
      weaknesses: {
        type: [String],
        default: [],
      },
      lineComments: {
        type: [
          {
            line: Number,
            comment: String,
            level: {
              type: String,
              enum: ['info', 'warning', 'error'],
              default: 'info',
            },
          },
        ],
        default: [],
      },
      improvements: {
        type: [String],
        default: [],
      },
      mistakes: {
        type: [String],
        default: [],
      },
      bestPractices: {
        type: [String],
        default: [],
      },
      explanation: {
        type: String,
        default: '',
      },
    },
    plagiarism: {
      score: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },
      matches: {
        type: [
          {
            submissionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Submission',
            },
            similarity: {
              type: Number,
              min: 0,
              max: 100,
            },
            snippet: {
              type: String,
            },
          },
        ],
        default: [],
      },
    },
    finalScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    execution: {
      passed: {
        type: Boolean,
        default: false,
      },
      score: {
        type: Number,
        default: 0,
      },
      results: {
        type: [
          {
            input: String,
            expected: String,
            actual: String,
            passed: Boolean,
          },
        ],
        default: [],
      },
      error: String,
    },
    xpEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'queued', 'processing', 'reviewing', 'completed', 'failed'],
      default: 'pending',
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

// Compound indexes for performance
submissionSchema.index({ userId: 1, taskId: 1 });
submissionSchema.index({ taskId: 1, createdAt: -1 });
submissionSchema.index({ userId: 1, createdAt: -1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ finalScore: -1 });

// Virtual for review status
submissionSchema.virtual('isReviewed').get(function () {
  return this.status === 'completed' && this.review.score !== undefined;
});

// Method to check if submission passed
submissionSchema.methods.isPassing = function () {
  return this.finalScore >= 60;
};

// Method to get review summary
submissionSchema.methods.getReviewSummary = function () {
  if (!this.review || !this.review.score) {
    return null;
  }

  return {
    score: this.review.score,
    finalScore: this.finalScore,
    hasMistakes: this.review.mistakes.length > 0,
    hasImprovements: this.review.improvements.length > 0,
    plagiarismScore: this.plagiarism.score,
  };
};

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;

