import crypto from 'crypto';

/**
 * Hash utility functions
 * Provides hashing capabilities for fingerprints and passwords
 */
class HashUtil {
  /**
   * Generate SHA-256 hash
   * @param {string} data - Data to hash
   * @returns {string} - Hexadecimal hash
   */
  static sha256(data) {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate MD5 hash (for quick comparisons)
   * @param {string} data - Data to hash
   * @returns {string} - Hexadecimal hash
   */
  static md5(data) {
    return crypto.createHash('md5').update(data).digest('hex');
  }

  /**
   * Generate rolling hash for k-gram fingerprinting
   * @param {string} text - Text to hash
   * @param {number} k - K-gram size (default: 5)
   * @returns {string[]} - Array of hash values
   */
  static rollingHash(text, k = 5) {
    const hashes = [];
    for (let i = 0; i <= text.length - k; i++) {
      const gram = text.substring(i, i + k);
      hashes.push(this.sha256(gram));
    }
    return hashes;
  }

  /**
   * Generate fingerprint hash from normalized code
   * @param {string} normalizedCode - Normalized code string
   * @returns {string} - Hash value
   */
  static generateFingerprint(normalizedCode) {
    return this.sha256(normalizedCode);
  }

  /**
   * Compare two hashes
   * @param {string} hash1 - First hash
   * @param {string} hash2 - Second hash
   * @returns {boolean} - True if hashes match
   */
  static compareHashes(hash1, hash2) {
    return hash1 === hash2;
  }
}

export default HashUtil;

