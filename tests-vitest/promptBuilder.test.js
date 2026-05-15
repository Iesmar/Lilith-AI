"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const promptBuilder_1 = require("../src/services/promptBuilder");
(0, vitest_1.describe)('buildContinuePrompt', () => {
    (0, vitest_1.test)('appends new user prompt to existing history', () => {
        const history = `User: Explain recursion
Lilith: Recursion is when a function calls itself.`;
        const result = (0, promptBuilder_1.buildContinuePrompt)(history, 'Can you give a simpler example?');
        (0, vitest_1.expect)(result).toBe(`User: Explain recursion
Lilith: Recursion is when a function calls itself.

User: Can you give a simpler example?
Lilith:`);
    });
    (0, vitest_1.test)('creates clean prompt when no history exists', () => {
        const result = (0, promptBuilder_1.buildContinuePrompt)('', 'continue');
        (0, vitest_1.expect)(result).toBe(`User: continue
Lilith:`);
    });
    (0, vitest_1.test)('does not duplicate history multiple times', () => {
        const history = `User: A
Lilith: B`;
        const result = (0, promptBuilder_1.buildContinuePrompt)(history, 'C');
        // should only contain ONE occurrence of previous conversation
        const occurrences = (result.match(/User: A/g) || []).length;
        (0, vitest_1.expect)(occurrences).toBe(1);
    });
    (0, vitest_1.test)('maintains required Lilith prompt structure', () => {
        const result = (0, promptBuilder_1.buildContinuePrompt)('User: A\nLilith: B', 'C');
        (0, vitest_1.expect)(result).toContain('User:');
        (0, vitest_1.expect)(result).toContain('Lilith:');
        (0, vitest_1.expect)(result.endsWith('Lilith:')).toBe(true);
    });
    (0, vitest_1.test)('does not mutate original history input', () => {
        const history = 'User: A\nLilith: B';
        const result = (0, promptBuilder_1.buildContinuePrompt)(history, 'C');
        (0, vitest_1.expect)(history).toBe('User: A\nLilith: B'); // unchanged
    });
});
//# sourceMappingURL=promptBuilder.test.js.map