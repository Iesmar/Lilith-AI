"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const promptBuilder_1 = require("../src/services/promptBuilder");
(0, vitest_1.describe)('conversation loop', () => {
    (0, vitest_1.test)('correctly builds multi-turn conversation', () => {
        let history = '';
        // Turn 1
        history = (0, promptBuilder_1.buildContinuePrompt)(history, 'Hello');
        (0, vitest_1.expect)(history).toContain('User: Hello');
        (0, vitest_1.expect)(history).toContain('Lilith:');
        // Simulate model response appended manually (like your controller does)
        history += 'Hi there';
        // Turn 2
        const next = (0, promptBuilder_1.buildContinuePrompt)(history, 'What can you do?');
        (0, vitest_1.expect)(next).toContain('User: What can you do?');
        (0, vitest_1.expect)(next).toContain('Lilith:');
    });
});
//# sourceMappingURL=conversationLoop.test.js.map