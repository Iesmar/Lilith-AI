import type { Message } from '../contracts/contracts';

import { marked } from 'marked';

function renderMarkdown(content: string): string {
  return marked.parse(content) as string;
}

export function uiRenderer(history: Message[]): string {
  return `
    <div class="chat">
      ${history.map(m => `
        <div class="msg ${m.role}">
          <b>${m.role}:</b>
          ${renderMarkdown(m.content)}
        </div>
      `).join("")}
    </div>
  `;
}