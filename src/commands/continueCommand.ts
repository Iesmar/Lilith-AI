import * as vscode from 'vscode';

import { getUserInstruction } from '../services/inputService';
import { processUserRequest } from '../orchestrator/_OLD_processUserRequest';
import type { UserRequest } from '../contracts/contracts';


export function registerContinueCommand( 
	handleUserRequest: (userRequest: UserRequest) => Promise<void>
)
{
	return vscode.commands.registerCommand('lilith-ai.continue', async () => {

		const userInstruction = await getUserInstruction(
			'Continue or type instruction...',
			'continue'
		);
		
		if (userInstruction === null) {
			return;
		}

		const userRequest : UserRequest = {
			commandType: 'continue',
			userInstruction,
			
			metadata: {
				timestamp: Date.now()
			}
		};

		//SEND userRequest be proccessed.
		await handleUserRequest(userRequest);
		
	});
}