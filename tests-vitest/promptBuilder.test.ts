import { describe, test, expect } from 'vitest';
import { buildContinuePrompt } from '../src/services/promptBuilder';

describe('buildContinuePrompt', () => {

	test('appends new user prompt to existing history', () => {
		const history = 
`User: Explain recursion
Lilith: Recursion is when a function calls itself.`;

		const result = buildContinuePrompt(
			history,
			'Can you give a simpler example?'
		);

		expect(result).toBe(
`User: Explain recursion
Lilith: Recursion is when a function calls itself.

User: Can you give a simpler example?
Lilith:`
    );

    });


    
    
    test('creates clean prompt when no history exists', () => {
	const result = buildContinuePrompt('', 'continue');

	expect(result).toBe(
`User: continue
Lilith:`
	);
    });



    test('does not duplicate history multiple times', () => {
        const history = 
`User: A
Lilith: B`;

	const result = buildContinuePrompt(history, 'C');

	// should only contain ONE occurrence of previous conversation
	const occurrences = (result.match(/User: A/g) || []).length;

	expect(occurrences).toBe(1);
    });


    test('maintains required Lilith prompt structure', () => {
	const result = buildContinuePrompt('User: A\nLilith: B', 'C');

	expect(result).toContain('User:');
	expect(result).toContain('Lilith:');
	expect(result.endsWith('Lilith:')).toBe(true);
    });

    test('does not mutate original history input', () => {
	const history = 'User: A\nLilith: B';

	const result = buildContinuePrompt(history, 'C');

	expect(history).toBe('User: A\nLilith: B'); // unchanged
});

});