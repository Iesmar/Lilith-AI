"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const vitest_2 = require("vitest");
const sessionManager_1 = require("../src/services/sessionManager");
const promptBuilder_1 = require("../src/services/promptBuilder");
vitest_1.vi.mock('vscode', () => ({
    window: {
        createWebviewPanel: vitest_1.vi.fn(() => ({
            webview: { html: '' },
            reveal: vitest_1.vi.fn(),
            dispose: vitest_1.vi.fn()
        })),
        createOutputChannel: () => ({
            appendLine: vitest_1.vi.fn(),
            show: vitest_1.vi.fn()
        }),
        showInformationMessage: vitest_1.vi.fn(),
        showErrorMessage: vitest_1.vi.fn(),
        showInputBox: vitest_1.vi.fn()
    },
    workspace: {
        workspaceFolders: [
            { uri: { fsPath: 'tests-vitest/mock-ui' } }
        ]
    },
    ViewColumn: { One: 1 }
}));
(0, vitest_1.describe)('conversation multi-turn state integrity', () => {
    (0, vitest_2.beforeEach)(() => {
        (0, sessionManager_1.resetConversation)();
    });
    (0, vitest_1.test)('preserves correct history across multiple turns', async () => {
        const { executeLilithPrompt } = await import('../src/controllers/lilithController.js');
        const { buildAskPrompt } = await import('../src/services/promptBuilder.js');
        const context = {
            extensionPath: 'tests-vitest/mock-ui'
        };
        const outputChannel = {
            appendLine: vitest_1.vi.fn(),
            show: vitest_1.vi.fn()
        };
        // ─────────────────────────────
        // TURN 1
        // ─────────────────────────────
        const userPrompt1 = 'What is recursion?';
        const fullPrompt1 = buildAskPrompt('', //conversationHistory!
        userPrompt1);
        await executeLilithPrompt(context, outputChannel, userPrompt1, fullPrompt1, `\nUser: ${userPrompt1}\nLilith: `);
        const historyAfterTurn1 = (0, sessionManager_1.getConversationHistory)();
        console.log('\n--- HISTORY AFTER TURN 1 ---\n');
        console.log(historyAfterTurn1);
        // ─────────────────────────────
        // TURN 2
        // ─────────────────────────────
        const conversationHistory = (0, sessionManager_1.getConversationHistory)();
        const userPrompt2 = 'Give a simpler example';
        const fullPrompt2 = (0, promptBuilder_1.buildContinuePrompt)(conversationHistory, userPrompt2);
        await executeLilithPrompt(context, outputChannel, userPrompt2, fullPrompt2, `\nUser: ${userPrompt2}\nLilith: `);
        const historyAfterTurn2 = (0, sessionManager_1.getConversationHistory)();
        console.log('\n--- HISTORY AFTER TURN 2 ---\n');
        console.log(historyAfterTurn2);
        // ─────────────────────────────
        // ASSERT REAL HISTORY
        // ─────────────────────────────
        const history = (0, sessionManager_1.getConversationHistory)();
        // User prompts preserved
        (0, vitest_1.expect)(history).toContain('User: What is recursion?');
        (0, vitest_1.expect)(history).toContain('User: Give a simpler example');
        // AI responses preserved
        (0, vitest_1.expect)(history).toContain('Lilith:');
        // Correct ordering
        (0, vitest_1.expect)(history.indexOf('What is recursion?')).toBeLessThan(history.indexOf('Give a simpler example'));
        // Prevent accidental duplication
        (0, vitest_1.expect)((history.match(/User:/g) || []).length).toBe(2);
        (0, vitest_1.expect)((history.match(/Lilith:/g) || []).length).toBe(2);
    });
});
//# sourceMappingURL=conversationMultiLoop.test.js.map