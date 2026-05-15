import { describe, test, expect } from 'vitest';

describe('execution layer contract', () => {

	test('sanity check: Node process can spawn child process', async () => {
		const { spawn } = await import('child_process');

		const p = spawn('node', ['-e', 'console.log("ok")']);

		let output = '';

		for await (const chunk of p.stdout) {
			output += chunk.toString();
		}

		expect(output.trim()).toBe('ok');
	});

});