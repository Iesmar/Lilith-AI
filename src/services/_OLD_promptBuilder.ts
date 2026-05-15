import { UserRequest } from "../contracts/contracts";
import type { Message } from "../contracts/contracts";

export function buildAskPrompt(
	history: Message[],
	userRequest: UserRequest,
	): string {

	const { userInstruction, selectedCode } = userRequest;

	// Normalize selected code block (optional injection)
	const codeBlock = selectedCode
		? `\nSelected CODE:\n\`\`\`\n${selectedCode}\n\`\`\`\n`
		: "";

	const finalUserInput = `${userInstruction}${codeBlock}`;

	// If we have history, continue conversation context
	if (history && history.length > 0) {
		return `${history}\n\nUser: ${finalUserInput}\nLilith:`;
	}

	return `User: ${finalUserInput}\nLilith:`;
}

export function buildContinuePrompt(
	history: Message[],
	userRequest: UserRequest
	): string {


	if (history) {
		return `${history}\n\nUser: ${userRequest.userInstruction}\nLilith:`;
	}

	return `User: ${userRequest.userInstruction}\nLilith:`;
}