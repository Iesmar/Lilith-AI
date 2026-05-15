import { describe, test, expect, beforeEach, vi} from 'vitest';

import {
	getConversationHistory,
	appendConversation,
	resetConversation
} from '../src/services/sessionManager';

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

describe('sessionManager state', () => {

	beforeEach(() => {
		resetConversation();
	});

	test('appendConversation stores data in memory', () => {

		appendConversation('User: Hello\nLilith: Hi');

		const history = getConversationHistory();

		expect(history).toContain('User: Hello');
		expect(history).toContain('Lilith: Hi');
	});

	test('multiple appends accumulate state', () => {

		appendConversation('User: A\nLilith: B\n');
		appendConversation('User: C\nLilith: D\n');

		const history = getConversationHistory();

		expect(history).toContain('User: A');
		expect(history).toContain('User: C');

		expect(history.match(/User:/g)?.length).toBe(2);
		expect(history.match(/Lilith:/g)?.length).toBe(2);
	});
});




