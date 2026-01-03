import { VM } from 'vm2';
import logger from '../../utils/logger.js';

/**
 * Execution Service
 * Safely executes user code against test cases using vm2
 */
class ExecutionService {
    /**
     * Execute code against test cases
     * @param {string} code - User code
     * @param {string} language - Programming language (only js supported for now in vm2)
     * @param {Array} testCases - Array of test cases
     * @returns {Promise<Object>} - Execution result
     */
    async execute(code, language, testCases) {
        if (language !== 'javascript') {
            return {
                passed: false,
                score: 0,
                results: [],
                error: `Execution not supported for ${language} yet. Only JavaScript is supported in this sandbox.`,
            };
        }

        try {
            const results = [];
            let passedCount = 0;

            // Prepare VM
            const vm = new VM({
                timeout: 1000, // 1 second timeout
                sandbox: {
                    console: {
                        log: () => { }, // Supress logs
                        error: () => { },
                    },
                },
            });

            // Wrap code to be testable
            // We expect the user to write a global function or code that matches the text case expectations
            // For simplicity, we assume the test case input is arguments to a function named 'solution' or similar,
            // OR we just append the test case call to the user code.

            // Better approach: We inject the user code into the VM, then we run the test calls.
            // However, we need to know the entry point.
            // Heuristic: We'll assume the user defines a function. We can wrap their code and try to invoke it if we know the function name,
            // OR we can wrap their code in a way that returns the function.

            // For this implementation, let's assume the user code defines a function.
            // We will loop through test cases, append the function call, and check the result.

            for (const testCase of testCases) {
                try {
                    // Construct the test script
                    // User code + Function Call
                    // Example:
                    // function add(a,b) { return a+b; }
                    // add(1,2)

                    // We need to parse inputs safely. 
                    // If input is "1, 2", we want to call function with 1, 2.
                    // If input is "[1,2]", we want to call with [1,2].

                    // We will attempt to use a standard wrapper
                    // Note: This relies on the user code actually defining the function name expected by the test runner,
                    // OR we can treat the entire code as an IIFE if it returns a value.

                    // Current Task Model: Input is String.

                    // We'll try to detect the function name or just blindly run input if it's a direct call.
                    // But usually code challenges ask for a function `solution(arg)`.

                    // Let's assume the test case input represents the function arguments AND the function call itself? 
                    // No, usually it's just the arguments.
                    // Let's try to extract the last defined function name or use a standard name 'solution'.

                    // Simple Strategy: append "; return " + input to the code? No, that assumes input is an expression.

                    // Let's assume for now the user code is just a function definition.
                    // We will execute the user code once to define functions in the sandbox.
                    vm.run(code);

                    // Now we try to find what function was defined?
                    // Difficult in vm2 without inspection.

                    // ALTERNATIVE: We can append the test case check.
                    // testCase.input: "reverseString('hello')"
                    // testCase.expectedOutput: "'olleh'"

                    // This requires the metadata to know the function name.
                    // If the task description says "Write a function reverseString", the input should probably be `reverseString('hello')`.
                    // Let's assume the `input` field in Task includes the function call for now, OR we update Task model to store `functionName`.

                    // Let's stick to: we treat `testCase.input` as the CODE TO EXECUTE after loading user code.
                    // validation:
                    const result = vm.run(testCase.input);

                    // Compare result with expectedOutput
                    // detailed comparison needed for arrays/objects
                    const serializedResult = JSON.stringify(result);
                    // If expected output is '3' and result is 3, we match.
                    // We'll trust loose equality or string comparison for now.

                    // Helper to normalize
                    const normalize = (val) => {
                        if (typeof val === 'string') return val.replace(/'/g, '"');
                        return JSON.stringify(val);
                    }

                    // We need to handle if expectedOutput is JSON or just a raw value.
                    // "3" vs 3.

                    const isMatch = serializedResult === testCase.expectedOutput ||
                        String(result) === testCase.expectedOutput ||
                        JSON.stringify(result) === testCase.expectedOutput;

                    if (isMatch) {
                        passedCount++;
                        results.push({
                            input: testCase.input,
                            expected: testCase.expectedOutput,
                            actual: serializedResult,
                            passed: true,
                        });
                    } else {
                        results.push({
                            input: testCase.input,
                            expected: testCase.expectedOutput,
                            actual: serializedResult,
                            passed: false,
                        });
                    }

                } catch (err) {
                    results.push({
                        input: testCase.input,
                        expected: testCase.expectedOutput,
                        actual: `Error: ${err.message}`,
                        passed: false,
                    });
                }
            }

            const score = Math.round((passedCount / testCases.length) * 100);

            return {
                passed: passedCount === testCases.length,
                score,
                results,
                error: null,
            };

        } catch (error) {
            logger.error('Execution failed:', error);
            return {
                passed: false,
                score: 0,
                results: [],
                error: `Runtime Error: ${error.message}`,
            };
        }
    }
}

export default ExecutionService;
