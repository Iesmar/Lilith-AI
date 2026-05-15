import * as vscode from 'vscode';

import { getRouterPath } from './configService';
import { runPythonPrompt } from './pythonRunner';

export async function executeLilithPrompt(
	fullPrompt: string,
): Promise<string> {

	// Resolve router path via config layer (no hardcoding)
	const routerPath = getRouterPath();

	if (!routerPath) {
		vscode.window.showErrorMessage("No workspace folder opened.");
		return "No workspace folder opened.";
	}
	console.log("FULL PROMPT:\n" + fullPrompt);
	// Execute Python (router.Py)
	const aiRespone = await runPythonPrompt(routerPath, fullPrompt);

	console.log("AI RESULT:", aiRespone);
	return aiRespone.output;
	
}