import type { Message } from "../contracts/contracts";


let currentSessionId = Date.now().toString();
let conversation: Message[] = [];

export function getConversation(): Message[] {
    return conversation;
}

export function addMessage(message: Message): void {
    conversation.push(message);
}

export function addUserMessage(content: string) {
  addMessage({
    role: "user",
    content,
    timestamp: Date.now()
  });
}

export function addAssistantMessage(content: string) {
  addMessage({
    role: "assistant",
    content,
    timestamp: Date.now()
  });
}

export function resetConversation(): void {
    conversation = [];
    currentSessionId = Date.now().toString();
}

export function getSessionId(): string {
    return currentSessionId;
}