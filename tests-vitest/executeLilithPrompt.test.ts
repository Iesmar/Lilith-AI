import { describe, test, expect, vi } from 'vitest';

// 1. MOCK FIRST (must be top-level, no variables)
vi.mock('vscode', () => {
	return {
		window: {
			createWebviewPanel: vi.fn(() => ({
				webview: {
					html: ''
				},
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
			workspaceFolders: [
				{ uri: { fsPath: '/mock/workspace' } }
			]
		},

		ViewColumn: {
			One: 1
		}
	};
});

describe('executeLilithPrompt controller', () => {

	test('runs with mock router', async () => {

		// 2. IMPORT AFTER MOCK
		const { executeLilithPrompt } = await import(
			'../src/controllers/lilithController'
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
			{
				routerPath: 'tests-vitest/mocks/router.mock.py',
				prompt: 'Hello'
			} as any
		);

		expect(outputChannel.appendLine).toBeDefined();
	});

});