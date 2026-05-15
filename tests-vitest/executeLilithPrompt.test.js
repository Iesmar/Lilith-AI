"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
// 1. MOCK FIRST (must be top-level, no variables)
vitest_1.vi.mock('vscode', () => {
    return {
        window: {
            createWebviewPanel: vitest_1.vi.fn(() => ({
                webview: {
                    html: ''
                },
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
                { uri: { fsPath: '/mock/workspace' } }
            ]
        },
        ViewColumn: {
            One: 1
        }
    };
});
(0, vitest_1.describe)('executeLilithPrompt controller', () => {
    (0, vitest_1.test)('runs with mock router', async () => {
        // 2. IMPORT AFTER MOCK
        const { executeLilithPrompt } = await import('../src/controllers/lilithController');
        const context = {
            extensionPath: 'tests-vitest/mock-ui'
        };
        const outputChannel = {
            appendLine: vitest_1.vi.fn(),
            show: vitest_1.vi.fn()
        };
        await executeLilithPrompt(context, outputChannel, {
            routerPath: 'tests-vitest/mocks/router.mock.py',
            prompt: 'Hello'
        });
        (0, vitest_1.expect)(outputChannel.appendLine).toBeDefined();
    });
});
//# sourceMappingURL=executeLilithPrompt.test.js.map