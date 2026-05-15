export type UserRequest = {
	source?: 'ask' | 'continue';
	userInstruction: string;
	selectedCode?: boolean;
	timestamp?: number;

	metadata?: {
		timestamp: number;
	};
};
/*
export type ExecutionContext = {
	// What the user actually typed (UI/history only)
	userPrompt: string;

	// Full LLM input (history + code + instructions)
	modelPrompt: string;

	// Exact conversation append format
	historyEntry: string;

	// Passive metadata layer (future-safe)
	metadata?: LilithMetadata;
};
*/

//// THIS IS SOMETHING FOR LATER ///