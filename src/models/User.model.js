import mongoose from 'mongoose';
import { ROLES, DEFAULT_USER_LEVEL, DEFAULT_USER_XP } from '../config/constants.js';

/**
 * User Model Schema
 * Represents users in the system (students and admins)
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false, // Don't return password hash by default
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.STUDENT,
    },
    xp: {
      type: Number,
      default: DEFAULT_USER_XP,
      min: 0,
    },
    level: {
      type: Number,
      default: DEFAULT_USER_LEVEL,
      min: 1,
    },
    badges: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for performance
// Note: email and username already have indexes from unique: true
// Only add additional indexes for non-unique fields
userSchema.index({ xp: -1 }); // For leaderboard queries

// Virtual for calculating XP needed for next level
userSchema.virtual('xpForNextLevel').get(function () {
  // Simple formula: level * 1000 XP per level
  return this.level * 1000;
});

// Method to check if user is admin
userSchema.methods.isAdmin = function () {
  return this.role === ROLES.ADMIN;
};

// Method to add XP and update level
userSchema.methods.addXP = function (xpAmount) {
  this.xp += xpAmount;

  // Calculate new level (simple formula: level = floor(xp / 1000) + 1)
  const newLevel = Math.floor(this.xp / 1000) + 1;
  if (newLevel > this.level) {
    this.level = newLevel;
  }

  return this.save();
};

// Method to add badge
userSchema.methods.addBadge = function (badgeName) {
  if (!this.badges.includes(badgeName)) {
    this.badges.push(badgeName);
    return this.save();
  }
  return Promise.resolve(this);
};

// Static method to find by email (with password hash)
userSchema.statics.findByEmailWithPassword = function (email) {
  return this.findOne({ email }).select('+passwordHash');
};

// Static method to find by username (with password hash)
userSchema.statics.findByUsernameWithPassword = function (username) {
  return this.findOne({ username }).select('+passwordHash');
};

const User = mongoose.model('User', userSchema);

export default User;

