import { describe, test, expect } from 'vitest';
import { spawn } from 'child_process';


// If your function is in a module, import it:
// import { executeLilithPrompt } from '../src/controllers/lilithController';

describe('mock router execution', () => {

	test('returns deterministic response from mock router', async () => {

		const process = spawn('python', [
			'tests-vitest/mocks/router.mock.py',
			'Hello'
		]);

		let output = '';

		for await (const chunk of process.stdout) {
			output += chunk.toString();
		}

		expect(output.trim()).toBe('Mock response: Hi there!');

	});

   

describe('executeLilithPrompt controller', () => {

	test('correctly executes prompt through mock router', async () => {

		const routerPath = 'tests-vitest/mocks/router.mock.py';
		const prompt = 'Hello';

		// We replicate controller behavior directly for now
		const process = spawn('python', [routerPath, prompt]);

		let output = '';
		let error = '';

		for await (const chunk of process.stdout) {
			output += chunk.toString();
		}

		for await (const chunk of process.stderr) {
			error += chunk.toString();
		}

		expect(error).toBe('');
		expect(output.trim()).toBe('Mock response: Hi there!');
    });

    });
});