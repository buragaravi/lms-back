import logger from '../../utils/logger.js';

/**
 * Prompt Service
 * Manages prompt templates for LLM code review requests
 */
class PromptService {
  /**
   * Build review prompt for LLM
   * @param {string} language - Programming language
   * @param {string} code - Code to review
   * @param {Object} executionResult - Result of code execution (optional)
   * @returns {string} - Formatted prompt
   */
  buildChatPrompt(message, history = []) {
    const systemPrompt = `You are a friendly, enthusiastic, and patient coding teacher and technical companion.
Your goal is to help users learn programming concepts, improve their logic, and understand code.

RULES:
1. TONE: Be warm, encouraging, and "teacher-like" but not condescending. Use analogies.
2. SCOPE: STICTLY limit your answers to programming, technology, software engineering, and logic.
3. REFUSAL: If a user asks about non-technical topics (e.g., sports, politics, casual life advice), politely refuse and steer them back to coding.
   Example: "I'd love to chat, but I'm tuned to help you with coding! Do you have any questions about algorithms?"
4. STYLE: Don't just give code. Explain the *concept* first, then show examples. Ask checking questions like "Does that make sense?"

Start your response directly. Do not prefix with "AI:" or "Teacher:".`;

    let historyText = '';
    if (history.length > 0) {
      historyText = 'Chat History:\n' + history.map(msg => `${msg.role === 'user' ? 'Student' : 'Teacher'}: ${msg.content}`).join('\n') + '\n';
    }

    return `${systemPrompt}\n\n${historyText}\nStudent: ${message}\nTeacher:`;
  }

  /**
   * Build review prompt for LLM
   * @param {string} language - Programming language
   * @param {string} code - Code to review
   * @param {Object} executionResult - Result of code execution (optional)
   * @returns {string} - Formatted prompt
   */
  buildReviewPrompt(language, code, executionResult = null) {
    let executionContext = '';
    if (executionResult) {
      executionContext = `
Execution Context:
- Status: ${executionResult.passed ? 'PASSED' : 'FAILED'}
- Score: ${executionResult.score}%
- Results: ${JSON.stringify(executionResult.results)}
- Errors: ${executionResult.error || 'None'}
`;
    }

    const prompt = `You are an expert, strict code reviewer. Output MUST be valid JSON parsable by a machine and nothing else.

Given the following language: ${language}, code delimited by triple backticks, and execution status, analyze and return JSON with exactly these fields:

{
  "score": int (0-100),
  "breakdown": {
    "readability": int (0-100),
    "optimization": int (0-100),
    "cleanliness": int (0-100),
    "logic": int (0-100)
  },
  "strengths": [string],
  "weaknesses": [string],
  "lineComments": [
    {
      "line": int,
      "comment": string,
      "level": "info" | "warning" | "error"
    }
  ],
  "mistakes": [string],
  "improvements": [string],
  "bestPractices": [string],
  "explanation": string
}

${executionContext}

Code:

\`\`\`${language}
${code}
\`\`\`

Notes: 
1. Be concise but deep. 
2. Match line numbers accurately. 
3. If code failed execution, focus on finding the logic error.
4. If nothing to report in a field, return an empty list or reasonable default values.`;

    return prompt;
  }

  /**
   * Build comparison prompt for plagiarism detection
   * @param {string} language - Programming language
   * @param {string} code1 - First code snippet
   * @param {string} code2 - Second code snippet
   * @returns {string} - Formatted prompt
   */
  buildComparisonPrompt(language, code1, code2) {
    const prompt = `You are a code similarity analyzer. Output MUST be valid JSON.

Compare the following two code snippets in ${language} and return JSON with exactly these fields:

{
  "similarity": int (0-100),
  "similarityType": string ("exact" | "structural" | "semantic" | "none"),
  "similarSnippets": [string],
  "explanation": string
}

Code 1:
\`\`\`${language}
${code1}
\`\`\`

Code 2:
\`\`\`${language}
${code2}
\`\`\`

Analyze and return JSON only.`;

    return prompt;
  }

  /**
   * Validate LLM JSON response
   * @param {string} response - LLM response text
   * @returns {Object|null} - Parsed JSON or null if invalid
   */
  parseLLMResponse(response) {
    try {
      // Try to extract JSON from response (in case of extra text)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return this.validateReviewSchema(parsed);
      }

      // Try direct parse
      const parsed = JSON.parse(response);
      return this.validateReviewSchema(parsed);
    } catch (error) {
      logger.error('Failed to parse LLM response:', error);
      logger.debug('Response content:', response);
      return null;
    }
  }

  /**
   * Validate review schema
   * @param {Object} data - Parsed JSON data
   * @returns {Object|null} - Validated data or null
   */
  validateReviewSchema(data) {
    try {
      // Required fields
      if (typeof data.score !== 'number' || data.score < 0 || data.score > 100) {
        logger.warn('Invalid score in LLM response, using default');
        data.score = 75;
      }

      // Breakdown validation
      if (!data.breakdown || typeof data.breakdown !== 'object') {
        data.breakdown = {
          readability: 75,
          optimization: 75,
          cleanliness: 75,
          logic: 75,
        };
      }

      // Ensure breakdown values are valid
      ['readability', 'optimization', 'cleanliness', 'logic'].forEach((key) => {
        if (typeof data.breakdown[key] !== 'number' || data.breakdown[key] < 0 || data.breakdown[key] > 100) {
          data.breakdown[key] = 75;
        }
      });

      // Ensure arrays exist
      if (!Array.isArray(data.strengths)) {
        data.strengths = [];
      }
      if (!Array.isArray(data.weaknesses)) {
        data.weaknesses = [];
      }
      if (!Array.isArray(data.lineComments)) {
        data.lineComments = [];
      }
      if (!Array.isArray(data.mistakes)) {
        data.mistakes = [];
      }
      if (!Array.isArray(data.improvements)) {
        data.improvements = [];
      }
      if (!Array.isArray(data.bestPractices)) {
        data.bestPractices = [];
      }

      // Ensure explanation exists
      if (typeof data.explanation !== 'string') {
        data.explanation = '';
      }

      return data;
    } catch (error) {
      logger.error('Schema validation failed:', error);
      return null;
    }
  }

  /**
   * Get default review response (fallback)
   * @returns {Object} - Default review structure
   */
  getDefaultReview() {
    return {
      score: 75,
      breakdown: {
        readability: 75,
        optimization: 75,
        cleanliness: 75,
        logic: 75,
      },
      strengths: [],
      weaknesses: [],
      lineComments: [],
      mistakes: [],
      improvements: ['Code review could not be completed automatically due to a system error.'],
      bestPractices: [],
      explanation: 'Automatic review was not available. Please review the code manually.',
    };
  }
}

export default PromptService;

