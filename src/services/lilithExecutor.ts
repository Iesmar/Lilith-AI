import { spawn } from 'child_process';
import { writeFileSync, readFileSync } from 'fs';
import path from 'path';
import * as vscode from 'vscode';


export function executeLilithPrompt(payload: any): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      console.log("[EXECUTE PAYLOAD]", payload);
      // 1. Write input state (single source of truth for Python)
      const workspaceRoot = vscode.workspace.workspaceFolders?.[0].uri.fsPath;
      const inputPath = path.join(workspaceRoot!, 'data', 'input.json');
      
      writeFileSync(inputPath, JSON.stringify(payload, null, 2), 'utf-8');

      // 2. Trigger Python process (no args needed anymore)
      console.log("BEFOR PYTHON");
      const py = spawn('python', ['router.py'], { 
        cwd: vscode.workspace.workspaceFolders?.[0].uri.fsPath,
        stdio:'inherit' });
      console.log("after Python");
      
      let aiOutput = '';
      let error = '';

      py.on('close', (code) => {
        if (code !== 0) {
          reject(error);
        } else {
          resolve(aiOutput);
        }
      });

    } catch (err: any) {
      reject(err.message || err);
    }
  });
}