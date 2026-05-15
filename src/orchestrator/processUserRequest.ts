import * as vscode from 'vscode';
import type { UserRequest, Message } from '../contracts/contracts';

import { buildAskPrompt, buildContinuePrompt } from '../services/_OLD_promptBuilder';
import { executeLilithPrompt } from '../services/lilithExecutor';
import { getConversation, } from '../services/sessionManager';

import { loadJasonConfig } from '../config/jasonLoader';


export async function processUserRequest(
	userRequest: UserRequest,
    historyBefore: Message[] 
): Promise<string> {
    // 1. build prompt
    console.log("PROCESS selectedCode length:", userRequest.selectedCode?.length);
    
    const config = loadJasonConfig();
    const history = getConversation();

	// 3. execute LLM
    const aiResponse = await executeLilithPrompt({
        config,
        userRequest,
        history
    });
    
    return aiResponse;
}
