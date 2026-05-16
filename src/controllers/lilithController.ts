import * as vscode from 'vscode';


import { addAssistantMessage} from '../services/sessionManager';
import { uiRenderer } from '../ui/uiRenderer';
import type { UserRequest } from '../contracts/contracts';
import { createLilithPanel, getWebviewContent } from '../ui/webviewRenderer';
import { executeLilithPrompt } from '../services/lilithExecutor';

console.log("[CONTROLLER ENTER]", Date.now());
console.trace("[CONTROLLER TRACE]");

export async function runLilithController(
	context: vscode.ExtensionContext,
	userRequest: UserRequest
): Promise<void> {

	// 1. Create panel
	const panel = createLilithPanel();
	console.log("[PANEL CREATED]", panel.title);
	console.log("[PANEL ID]", panel.viewType);
	console.log("[PANEL INSTANCE]", panel);
	
	// 2. run orchestartion/brain
	const aiRespones = await executeLilithPrompt(userRequest);
	addAssistantMessage(aiRespones);

	// 5. Wrap full webview HTML
	const html = getWebviewContent(context, uiRenderer());


	// 4. update webview panel
	panel.webview.html = html;
}