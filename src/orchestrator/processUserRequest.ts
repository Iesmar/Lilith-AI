import * as vscode from 'vscode';
import type { UserRequest, Message } from '../contracts/contracts';

import { buildAskPrompt, buildContinuePrompt } from '../services/promptBuilder';
import { executeLilithPrompt } from '../services/lilithExecutor';
import { getConversation, } from '../services/sessionManager';

export async function processUserRequest(
	userRequest: UserRequest,
    historyBefore: Message[] 
): Promise<string> {
	
	// 1. read history if needed
    const convHistory = getConversation();
	
    // 2. build prompt
    console.log("PROCESS selectedCode length:", userRequest.selectedCode?.length);
    const promptMap = {
	    ask: () => buildAskPrompt([], userRequest),
	    continue: () => buildContinuePrompt(historyBefore, userRequest)
    };

    const fullPrompt = promptMap[userRequest.commandType]();
	// 3. execute LLM
    const aiResponse = await executeLilithPrompt(fullPrompt);
    
    return aiResponse;
}
