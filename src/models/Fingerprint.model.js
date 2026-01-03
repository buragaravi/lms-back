import mongoose from 'mongoose';

/**
 * Fingerprint Model Schema
 * Stores normalized code fingerprints for plagiarism detection
 */
const fingerprintSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: [true, 'Submission ID is required'],
      unique: true,
      index: true,
    },
    normalized: {
      type: String,
      required: [true, 'Normalized code is required'],
    },
    hash: {
      type: String,
      required: [true, 'Hash is required'],
      index: true, // Indexed for fast lookups
    },
    tokens: {
      type: [String],
      default: [],
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      index: true,
    },
    metadata: {
      codeLength: {
        type: Number,
      },
      tokenCount: {
        type: Number,
      },
      structureHash: {
        type: String,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound index for fast similarity searches
fingerprintSchema.index({ hash: 1, language: 1 });
fingerprintSchema.index({ language: 1, 'metadata.structureHash': 1 });

// Method to check if fingerprint matches
fingerprintSchema.methods.matches = function (otherFingerprint) {
  return this.hash === otherFingerprint.hash;
};

// Static method to find similar fingerprints
fingerprintSchema.statics.findSimilar = function (hash, language, threshold = 0.8) {
  // Find fingerprints with same hash (exact match)
  return this.find({
    hash,
    language,
  });
};

// Static method to find by submission ID
fingerprintSchema.statics.findBySubmissionId = function (submissionId) {
  return this.findOne({ submissionId });
};

const Fingerprint = mongoose.model('Fingerprint', fingerprintSchema);

export default Fingerprint;

