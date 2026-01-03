import llmService from '../services/review/llm.service.js';
import logger from '../utils/logger.js';

const _llmService = new llmService();

/**
 * Chat with AI Assistant
 * POST /api/ai/chat
 */
export const chat = async (req, res) => {
    try {
        const { message, history } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Message is required',
            });
        }

        const response = await _llmService.chat(message, history);

        res.json({
            success: true,
            response,
        });
    } catch (error) {
        logger.error('AI chat error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate AI response',
            error: error.message,
        });
    }
};
