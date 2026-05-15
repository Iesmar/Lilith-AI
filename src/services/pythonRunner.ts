import { spawn } from 'child_process';
import { getPythonExecutable } from './configService';

export async function runPythonPrompt(
	routerPath: string,
	routerPrompt: string
): Promise<{ output: string; error: string }> {

	return new Promise((resolve) => {

		const pythonExecutable = getPythonExecutable();

		const pythonProcess = spawn(pythonExecutable, [routerPath, routerPrompt]);

		let outputData = "";
		let errorData = "";

		pythonProcess.stdout.on("data", (data) => {
			outputData += data.toString();
		});

		pythonProcess.stderr.on("data", (data) => {
			errorData += data.toString();
		});

		pythonProcess.on("close", () => {
			resolve({
				output: outputData,
				error: errorData
			});
		});
	});
}