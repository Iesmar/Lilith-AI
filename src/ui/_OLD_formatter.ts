import { formatChatMessage } from './chatFormatter';
import { marked } from "marked";

export function formatLilithResponse(
    userPrompt: string,
    rawOutput: string
): string {
    const renderedOutput = marked.parse(rawOutput);
    return formatChatMessage(userPrompt, renderedOutput);
}