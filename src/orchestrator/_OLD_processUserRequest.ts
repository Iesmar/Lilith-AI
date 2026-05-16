import * as vscode from 'vscode';
import type { UserRequest, Message } from '../contracts/contracts';

import { executeLilithPrompt } from '../services/lilithExecutor';


export async function processUserRequest(
	userRequest: UserRequest,
): Promise<string> {
    // 1. build prompt
    console.log("PROCESS selectedCode length:", userRequest.selectedCode?.length);
    
	// 3. execute LLM
    const aiResponse = await executeLilithPrompt(userRequest);
    
    return aiResponse;
}
