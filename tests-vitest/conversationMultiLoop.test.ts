
import { describe, test, expect, vi } from 'vitest';
import { beforeEach, } from 'vitest';

import {
	getConversationHistory,
	resetConversation
} from '../src/services/sessionManager';
import { buildContinuePrompt } from '../src/services/promptBuilder';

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
		workspaceFolders: [
			{ uri: { fsPath: 'tests-vitest/mock-ui' } }
		]
	},
	ViewColumn: { One: 1 }
}));

describe('conversation multi-turn state integrity', () => {

	beforeEach(() => {
		resetConversation();
	});

	test.skip('preserves correct history across multiple turns', async () => {

		const { executeLilithPrompt } = await import(
			'../src/controllers/lilithController.js'
		);
		const { buildAskPrompt } = await import(
			'../src/services/promptBuilder.js'
		);


		const context = {
			extensionPath: 'tests-vitest/mock-ui'
		} as any;

		const outputChannel = {
			appendLine: vi.fn(),
			show: vi.fn()
		};

		// ─────────────────────────────
		// TURN 1
		// ─────────────────────────────
		const userPrompt1 = 'What is recursion?';
		const fullPrompt1 = buildAskPrompt(
			'TEST 123',
			userPrompt1
		);

		await executeLilithPrompt(
			context,
			outputChannel as any,
			userPrompt1,
			fullPrompt1,
			`\nUser: ${userPrompt1}\nLilith: `,
		);

		const historyAfterTurn1 = getConversationHistory();
		console.log('\n--- HISTORY AFTER TURN 1 ---\n');
		console.log(historyAfterTurn1);

		// ─────────────────────────────
		// TURN 2
		// ─────────────────────────────
		const conversationHistory = getConversationHistory();
		const userPrompt2 = 'Give a simpler example';

		const fullPrompt2 = buildContinuePrompt(
			conversationHistory,
			userPrompt2
		);
		
		await executeLilithPrompt(
			context,
			outputChannel as any,
			userPrompt2,
			fullPrompt2,
			`\nUser: ${userPrompt2}\nLilith: `
		);

		const historyAfterTurn2 = getConversationHistory();
		console.log('\n--- HISTORY AFTER TURN 2 ---\n');
		console.log(historyAfterTurn2);

		// ─────────────────────────────
		// ASSERT REAL HISTORY
		// ─────────────────────────────
		const history = getConversationHistory();

		// User prompts preserved
		expect(history).toContain('User: What is recursion?');
		expect(history).toContain('User: Give a simpler example');

		// AI responses preserved
		expect(history).toContain('Lilith:');

		// Correct ordering
		expect(
			history.indexOf('What is recursion?')
		).toBeLessThan(
			history.indexOf('Give a simpler example')
		);

		// Prevent accidental duplication
		expect(
			(history.match(/User:/g) || []).length
		).toBe(2);

		expect(
			(history.match(/Lilith:/g) || []).length
		).toBe(2);
	});
});
