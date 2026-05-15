import { describe, test, expect } from 'vitest';
import { buildContinuePrompt } from '../src/services/promptBuilder';

describe('conversation loop', () => {

	test('correctly builds multi-turn conversation', () => {

		let history = '';

		// Turn 1
		history = buildContinuePrompt(history, 'Hello');

		expect(history).toContain('User: Hello');
		expect(history).toContain('Lilith:');

		// Simulate model response appended manually (like your controller does)
		history += 'Hi there';

		// Turn 2
		const next = buildContinuePrompt(history, 'What can you do?');

		expect(next).toContain('User: What can you do?');
		expect(next).toContain('Lilith:');

	});
});