import * as vscode from 'vscode';

import { processUserRequest } from '../orchestrator/processUserRequest';
import { addAssistantMessage, addUserMessage, getConversation} from '../services/sessionManager';
import { uiRenderer } from '../ui/uiRenderer';
import type { UserRequest } from '../contracts/contracts';
import { createLilithPanel, getWebviewContent } from '../ui/webviewRenderer';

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
	
	// 
	addUserMessage(userRequest.userInstruction);
	const historyBefore = getConversation();
	// 2. run orchestartion/brain
	const aiRespones = await processUserRequest(userRequest, historyBefore);
	addAssistantMessage(aiRespones);

	// 3. get data for webpage
	const history = getConversation();

	// 5. Wrap full webview HTML
	const html = getWebviewContent(context, uiRenderer(history));


	// 4. update webview panel
	panel.webview.html = html;
}