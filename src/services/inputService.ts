import * as vscode from 'vscode';

/**
 * Gets a normalized user instruction from VS Code input box.
 * - Returns string if user provides input (or empty → default)
 * - Returns null if user cancels (Esc)
 */
export async function getUserInstruction(
	placeHolder: string,
	defaultValue: string
	): Promise<string | null> {

	const userInput = await vscode.window.showInputBox({
		placeHolder
	});

	// user cancelled input box
	if (userInput === undefined) {
		return null;
	}

	const trimmed = userInput.trim();

	// fallback default
	return trimmed.length > 0 ? trimmed : defaultValue;
}