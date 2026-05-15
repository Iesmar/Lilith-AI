import * as vscode from 'vscode';

import { resetConversation } from '../services/sessionManager';

export function registerResetCommand() {
	return vscode.commands.registerCommand('lilith-ai.reset', () => {

		resetConversation();

		vscode.window.showInformationMessage("Lilith chat reset");
	});
}