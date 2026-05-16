import * as vscode from 'vscode';

import { getUserInstruction } from '../services/inputService';
import { processUserRequest } from '../orchestrator/_OLD_processUserRequest';
import type { UserRequest } from '../contracts/contracts';

export function registerAskCommand(
	handleUserRequest: (userRequest: UserRequest) => Promise<void>
	){
	return vscode.commands.registerCommand('lilith-ai.ask', async () => {

		const editor = vscode.window.activeTextEditor;

		if (!editor) {
			vscode.window.showInformationMessage("No active editor");
			return;
		}

		const selectedCode = editor.document.getText(editor.selection);
		const userInstruction = await getUserInstruction(
				'Continue or type instruction...',
				'continue'
			);

		if (!userInstruction) {
			return;
		}



		const cleanSelectedCode = selectedCode
			? selectedCode.replace(/^\r?\n/, "").trimEnd()
			: "";

		const userRequest: UserRequest = {
			commandType: 'ask',
			userInstruction,
			selectedCode: cleanSelectedCode,
			
			metadata: {
				timestamp: Date.now()
			}
		};
	
		//SEND userRequest be proccessed.
		await handleUserRequest(userRequest);
	});
}