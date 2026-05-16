import fs from 'fs';
import path from 'path';
import * as vscode from 'vscode';

import type { Message } from '../contracts/contracts';
import { marked } from 'marked';

const workspaceRoot = vscode.workspace.workspaceFolders?.[0].uri.fsPath || '';
const HISTORY_PATH = path.join(workspaceRoot, 'data', 'history.json');

/**
 * Load conversation history from history.json
 */
export function loadConversationHistory(): Message[] {
  try {
    console.log("Loading history from:", HISTORY_PATH);

    if (!fs.existsSync(HISTORY_PATH)) {
      console.warn("history.json not found");
      return [];
    }

    const raw = fs.readFileSync(HISTORY_PATH, 'utf-8');
    console.log("Raw history:", raw);

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      console.warn("history.json is not an array");
      return [];
    }

    return parsed.filter(
      (msg): msg is Message =>
        msg &&
        typeof msg.role === 'string' &&
        typeof msg.content === 'string'
    );

  } catch (error) {
    console.error("Failed to load history:", error);
    return [];
  }
}

/**
 * Markdown → HTML
 */
function renderMarkdown(content: string): string {
  return marked.parse(content) as string;
}

/**
 * Render conversation history UI
 */
export function uiRenderer(): string {
  const history = loadConversationHistory();

  let html = `<div class="chat-container">`;

  for (let i = 0; i < history.length; i += 2) {
    const userMsg = history[i];
    const assistantMsg = history[i + 1];

    html += `
      <div class="turn-block">
        <div class="turn-separator">─ Conversation ─</div>

        <div class="message-row user">
          <div class="message-bubble user">
            ${renderMarkdown(userMsg?.content ?? '')}
          </div>
        </div>

        ${assistantMsg ? `
          <div class="message-row assistant">
            <div class="message-bubble assistant">
              ${renderMarkdown(assistantMsg.content)}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  //anchor for scrolling
  html += `<div id="chat-end"></div>`;
  html += `</div>`;
  return html;
}