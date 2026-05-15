import * as fs from 'fs';
import * as path from 'path';

import type { JasonConfig } from '../contracts/contracts';

const defaultConfig: JasonConfig = {
  projectName: "Lilith",
  defaultModel: "qwen3.5:9b",
  fallbackModel: "llama3.1:8b",
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: "You are Lilith, a local AI coding assistant.",
  agents: {
    planner: "qwen3.5:9b",
    coder: "qwen3.5:9b",
    reviewer: "llama3.1:8b"
  },
  ui: {
    markdown: true,
    showThinking: false
  }
};

export function loadJasonConfig(): JasonConfig {
  const configPath = path.join(process.cwd(), '.json');

  try {
    if (!fs.existsSync(configPath)) {
      console.warn('[Jason] No .json file found. Using defaults.');
      return defaultConfig;
    }

    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw);

    return {
      ...defaultConfig,
      ...parsed,
      agents: {
        ...defaultConfig.agents,
        ...parsed.agents
      },
      ui: {
        ...defaultConfig.ui,
        ...parsed.ui
      }
    };
  } catch (error) {
    console.error('[Jason] Failed to load config:', error);
    return defaultConfig;
  }
}