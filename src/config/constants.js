/**
 * Application constants
 * Centralized configuration values
 */

export const ROLES = {
  STUDENT: 'student',
  ADMIN: 'admin',
};

export const TASK_DIFFICULTY = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
};

export const SUPPORTED_LANGUAGES = [
  'javascript',
  'python',
  'java',
  'cpp',
  'c',
  'typescript',
];

export const SCORING_WEIGHTS = {
  QUALITY: parseFloat(process.env.SCORING_WEIGHTS_QUALITY) || 0.4,
  READABILITY: parseFloat(process.env.SCORING_WEIGHTS_READABILITY) || 0.2,
  CLEANLINESS: parseFloat(process.env.SCORING_WEIGHTS_CLEANLINESS) || 0.2,
  OPTIMIZATION: parseFloat(process.env.SCORING_WEIGHTS_OPTIMIZATION) || 0.2,
};

export const PLAGIARISM_WEIGHTS = {
  FINGERPRINT: parseFloat(process.env.PLAGIARISM_FINGERPRINT_WEIGHT) || 0.5,
  AST: parseFloat(process.env.PLAGIARISM_AST_WEIGHT) || 0.3,
  LLM: parseFloat(process.env.PLAGIARISM_LLM_WEIGHT) || 0.2,
};

export const PLAGIARISM_THRESHOLDS = {
  SUSPICIOUS: parseFloat(process.env.PLAGIARISM_THRESHOLD_SUSPICIOUS) || 20,
  LIKELY: parseFloat(process.env.PLAGIARISM_THRESHOLD_LIKELY) || 50,
};

export const XP_MULTIPLIERS = {
  EXCELLENT: parseFloat(process.env.XP_MULTIPLIER_EXCELLENT) || 1.2, // >= 90
  GOOD: parseFloat(process.env.XP_MULTIPLIER_GOOD) || 1.0, // 75-89
  AVERAGE: parseFloat(process.env.XP_MULTIPLIER_AVERAGE) || 0.7, // 60-74
  POOR: parseFloat(process.env.XP_MULTIPLIER_POOR) || 0.3, // < 60
};

export const PLAGIARISM_PENALTY_MAX = parseFloat(process.env.PLAGIARISM_PENALTY_MAX) || 30;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const DEFAULT_XP_REWARD = 100;
export const DEFAULT_USER_LEVEL = 1;
export const DEFAULT_USER_XP = 0;

