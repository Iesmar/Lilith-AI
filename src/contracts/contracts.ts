export type UserRequest = {
	commandType: 'ask' | 'continue';
	userInstruction: string;
	selectedCode?: string;
	metadata?: {
		timestamp: number;
	};
};

export type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
};

//Layer 2: Core orchestration (the "brain")
export type ProcessUserRequest = (
	request: UserRequest
) => Promise<string>;


//Converts structured input into an LLM-ready prompt 
export type PromptBuilder = (
	request: UserRequest,
	history: string
) => string;


//Pure execution layer (no logic, only model call)
export type ExecuteLLM = (
	fullPrompt: string
) => Promise<string>;


//Session storage contract
export type SessionManager = {
	getConversationHistory: () => string;
	appendConversation: (entry: string) => void;
	resetConversation: () => void;
};


//UI rendering function contract
export type UIRenderer = (
	input: Message
) => string;

// .json configure for CLI import
export interface JasonConfig {
  projectName: string;
  defaultModel: string;
  fallbackModel: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  agents: {
    planner: string;
    coder: string;
    reviewer: string;
  };
  ui: {
    markdown: boolean;
    showThinking: boolean;
  };
}