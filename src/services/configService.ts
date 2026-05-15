import * as vscode from 'vscode';
import * as path from 'path';

export function getWorkspacePath(): string | null {
	return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || null;
}

export function getRouterPath(): string | null {
	const workspacePath = getWorkspacePath();

	if (!workspacePath) {
		return null;
	}

	return path.join(workspacePath, 'router.py');
}

export function getPythonExecutable(): string {
	// Future-proof:
	// Could later read from VS Code settings or extension config
	return "python";
}