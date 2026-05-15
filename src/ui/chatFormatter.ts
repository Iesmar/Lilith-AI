export function formatChatMessage(userPrompt: string, aiResponse: string): string {
	const timestamp = new Date().toLocaleTimeString();

	return `
	<div class="chat-entry">
		<div class="timestamp">[${timestamp}]</div>
		<div class="user-message"><strong>You:</strong> ${userPrompt}</div>
		<hr>
		<div class="ai-message">${aiResponse}</div>
	</div>
	`;
}