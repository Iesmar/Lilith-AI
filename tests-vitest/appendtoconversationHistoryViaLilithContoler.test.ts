import { describe, test, expect, beforeEach, vi } from 'vitest';

import * as sessionManager from '../src/services/sessionManager.js';

vi.mock('vscode', () => ({
	window: {
		createWebviewPanel: vi.fn(() => ({
			webview: { html: '' },
			reveal: vi.fn(),
			dispose: vi.fn()
		})),
		createOutputChannel: () => ({
			appendLine: vi.fn(),
			show: vi.fn()
		}),
		showInformationMessage: vi.fn(),
		showErrorMessage: vi.fn(),
		showInputBox: vi.fn()
	},
	workspace: {
		workspaceFolders: [{ uri: { fsPath: 'mock' } }]
	},
	ViewColumn: { One: 1 }
}));

describe('executeLilithPrompt → sessionManager spy integration', () => {

	beforeEach(() => {
		sessionManager.resetConversation();
		vi.clearAllMocks();
	});

	test('calls appendConversation and updates history', async () => {

		const appendSpy = vi.spyOn(sessionManager, 'appendConversation');

		const { executeLilithPrompt } = await import(
			'../src/controllers/lilithController.js'
		);

		const context = {
			extensionPath: 'tests-vitest/mock-ui'
		} as any;

		const outputChannel = {
			appendLine: vi.fn(),
			show: vi.fn()
		};

		await executeLilithPrompt(
			context,
			outputChannel as any,
			'What is recursion?',
			'User: What is recursion?\nLilith:',
			`\nUser: What is recursion?\nLilith: `
		);

		// ─────────────────────────────
		// ASSERTIONS
		// ─────────────────────────────

		expect(appendSpy).toHaveBeenCalled();

		const history = sessionManager.getConversationHistory();

		console.log('\n--- HISTORY ---\n', history);

		expect(history).toContain('User: What is recursion');
		expect(history).toContain('Lilith:');
	});
});