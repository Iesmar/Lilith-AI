import * as vscode from 'vscode';

import { registerAskCommand } from './commands/askCommand';
import { registerContinueCommand } from './commands/continueCommand';
import { registerResetCommand } from './commands/resetCommand';
import { runLilithController } from './controllers/lilithController';

export function activate(context: vscode.ExtensionContext) {

	// Shared logging channel (single instance for entire extension)
	const outputChannel = vscode.window.createOutputChannel("Lilith-AI");
	
	outputChannel.appendLine("[Lilith] Extension activating...");

	// Register command modules
	const askCommand = registerAskCommand(async (userRequest) => {
		await runLilithController(context, userRequest);
	});
	const continueCommand = registerContinueCommand(async (userRequest) => {
		await runLilithController(context, userRequest);
	});
	const resetCommand = registerResetCommand();

	// Lifecycle management
	context.subscriptions.push(
		askCommand,
		continueCommand,
		resetCommand,
		outputChannel
	);

	outputChannel.appendLine("[Lilith] Extension activated successfully.");
}

export function deactivate() {
	// Keep intentionally minimal
}