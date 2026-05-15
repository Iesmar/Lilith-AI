"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const child_process_1 = require("child_process");
// If your function is in a module, import it:
// import { executeLilithPrompt } from '../src/controllers/lilithController';
(0, vitest_1.describe)('mock router execution', () => {
    (0, vitest_1.test)('returns deterministic response from mock router', async () => {
        const process = (0, child_process_1.spawn)('python', [
            'tests-vitest/mocks/router.mock.py',
            'Hello'
        ]);
        let output = '';
        for await (const chunk of process.stdout) {
            output += chunk.toString();
        }
        (0, vitest_1.expect)(output.trim()).toBe('Mock response: Hi there!');
    });
    (0, vitest_1.describe)('executeLilithPrompt controller', () => {
        (0, vitest_1.test)('correctly executes prompt through mock router', async () => {
            const routerPath = 'tests-vitest/mocks/router.mock.py';
            const prompt = 'Hello';
            // We replicate controller behavior directly for now
            const process = (0, child_process_1.spawn)('python', [routerPath, prompt]);
            let output = '';
            let error = '';
            for await (const chunk of process.stdout) {
                output += chunk.toString();
            }
            for await (const chunk of process.stderr) {
                error += chunk.toString();
            }
            (0, vitest_1.expect)(error).toBe('');
            (0, vitest_1.expect)(output.trim()).toBe('Mock response: Hi there!');
        });
    });
});
//# sourceMappingURL=execution.mock.test.js.map