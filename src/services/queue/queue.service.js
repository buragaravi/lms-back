import EventEmitter from 'events';
import logger from '../../utils/logger.js';

/**
 * Queue Service
 * Simple in-memory job queue for background processing
 * In production, replace this with Redis/BullMQ
 */
class QueueService extends EventEmitter {
    constructor() {
        super();
        this.jobs = [];
        this.isProcessing = false;
        this.handlers = new Map();
    }

    /**
     * Register a job handler
     * @param {string} type - Job type
     * @param {Function} handler - Handler function
     */
    registerHandler(type, handler) {
        this.handlers.set(type, handler);
        logger.info(`Registered handler for job type: ${type}`);
    }

    /**
     * Add job to queue
     * @param {string} type - Job type
     * @param {Object} data - Job payload
     * @returns {Object} - Job object
     */
    addJob(type, data) {
        const job = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            type,
            data,
            status: 'pending',
            createdAt: new Date(),
        };

        this.jobs.push(job);
        logger.info(`Job added to queue: ${job.id} (${type})`);

        // Trigger processing (fire and forget)
        this.processQueue();

        return job;
    }

    /**
     * Process the queue
     */
    async processQueue() {
        if (this.isProcessing) return;
        if (this.jobs.length === 0) return;

        this.isProcessing = true;

        try {
            while (this.jobs.length > 0) {
                const job = this.jobs.shift(); // FIFO

                const handler = this.handlers.get(job.type);
                if (!handler) {
                    logger.error(`No handler for job type: ${job.type}`);
                    job.status = 'failed';
                    job.error = 'No handler';
                    continue;
                }

                try {
                    logger.info(`Processing job: ${job.id}`);
                    job.status = 'processing';

                    // Execute handler
                    const result = await handler(job);

                    job.status = 'completed';
                    job.result = result;
                    logger.info(`Job completed: ${job.id}`);

                    this.emit('job:completed', job);
                } catch (error) {
                    logger.error(`Job failed: ${job.id}`, error);
                    job.status = 'failed';
                    job.error = error.message;

                    this.emit('job:failed', job);
                }
            }
        } catch (error) {
            logger.error('Queue processing error:', error);
        } finally {
            this.isProcessing = false;
        }
    }

    /**
     * Get job status
     * @param {string} jobId 
     */
    getJob(jobId) {
        // In a real system, we would query Redis/DB. 
        // Here we only have in-memory active/recent jobs.
        // Ideally handled by persistence layer (Database).
        // This helper might not be useful if we persist state to DB immediately.
        return null;
    }
}

// Singleton
const queueService = new QueueService();
export default queueService;
