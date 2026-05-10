import { formatChatMessage } from './chatFormatter';

import * as vscode from 'vscode';
import { spawn } from 'child_process';

import * as fs from 'fs';
import * as path from 'path';

const { marked } = require("marked");

let currentSessionId = Date.now().toString();
let conversationHistory = "";

function getTimestamp(): string {
	return new Date().toLocaleTimeString();
}

export function activate(context: vscode.ExtensionContext) {

	function getWebviewContent(panel: vscode.WebviewPanel, text: string) {

	const htmlPath = path.join(context.extensionPath, 'ui', 'webview.html');
	const cssPath = path.join(context.extensionPath, 'ui', 'webview.css');

	let html = fs.readFileSync(htmlPath, 'utf8');
	const css = fs.readFileSync(cssPath, 'utf8');

	html = html.replace('{{STYLE}}', css);
	html = html.replace('{{OUTPUT}}', text);

	return html;
	}

	async function runLilithPrompt(panel: vscode.WebviewPanel, routerPath: string,prompt: string,
		onDone?: (output: string) => void){

		// Wraps Python execution in a Promise so we can "await" it cleanly
		return new Promise<void>((resolve) => {

			// Starts the Python process and passes prompt as CLI argument
			const pythonProcess = spawn("python", [routerPath, prompt]);

			// Collects standard output from Python (AI response)
			let outputData = "";

			// Collects error output from Python (crashes, tracebacks, etc.)
			let errorData = "";

			// Fired whenever Python prints normal output
			pythonProcess.stdout.on("data", (data) => {
				outputData += data.toString();
			});

			// Fired whenever Python prints errors
			pythonProcess.stderr.on("data", (data) => {
				errorData += data.toString();
			});

			// Runs when Python process finishes
			pythonProcess.on("close", () => {

				// If Python produced errors, show them directly in the webview
				if (errorData) {
					panel.webview.html = getWebviewContent(panel, errorData);
					resolve();
					return;
				}

				// Convert raw markdown response into HTML
				const renderedOutput = marked.parse(outputData);

				// Convert into chat UI format (user + AI block + timestamp etc.)
				const formattedOutput = formatChatMessage(prompt, renderedOutput);

				// Render final HTML inside webview
				panel.webview.html = getWebviewContent(panel, formattedOutput);

				// Optional callback: lets caller update conversation history
				if (onDone) {
					onDone(outputData);
				}

				// Signal that async execution is finished
				resolve();
			});
		});
	}

	// Create an output channel for logging
	const output = vscode.window.createOutputChannel("Lilith-AI");

	// Register the main Lilith-AI command
	const disposable = vscode.commands.registerCommand('lilith-ai.ask', async () => {
		
		// get from the editor
		const editor = vscode.window.activeTextEditor;
		// get from selection
		const isFromContextMenu = !!editor?.selection && !editor.selection.isEmpty;
		// temporary log the right click - we will build here when things get send to python.
		console.log("Source:", isFromContextMenu ? "context_menu" : "command_palette");

		if (!editor) {
			vscode.window.showInformationMessage("No active editor");
			return;
		}

		// Grab what is selected
		const selection = editor.selection;
		const selectedText = editor.document.getText(selection);

		// Debug safety check (temporary)
		console.log("Selected text length:", selectedText.length);
		
		// give a quick reminder that nothing is selected
		if (!selectedText || selectedText.trim().length === 0) {
            vscode.window.showInformationMessage("No code selected (or selection is empty)");
        }

        const prompt = await vscode.window.showInputBox({
            placeHolder: 'Ask Lilith-AI'
        });

        if (!prompt) {
            return;
        }

        const cleanSelection = selectedText
            ? selectedText.replace(/^\r?\n/, "").trimEnd()
            : "";

        const finalPrompt = cleanSelection
		? `${prompt}\n\`\`\`\nSelected CODE:\n\`\`\`\n\`\`\`\n${cleanSelection}\n\`\`\`\n`
		: prompt;
		
		// create out put panel.
		const panel = vscode.window.createWebviewPanel(
			'lilithAI',
			'Lilith-AI',
			vscode.ViewColumn.One,
			{ enableScripts: true }
		);

		const workspacePath = vscode.workspace.workspaceFolders?.[0].uri.fsPath;

		if (!workspacePath) {
			vscode.window.showErrorMessage("No workspace folder opened. Open your project folder first!");
			return;
		}

		const routerPath = `${workspacePath}\\router.py`;
		
		// history and new prompt are combined into full prompt
		const fullPrompt = conversationHistory
			? `${conversationHistory}\n\nUser: ${finalPrompt}\nLilith:`
			: `User: ${finalPrompt}\nLilith:`;

		// promt is send to router.py and from there the correct AI model is selected.
		await runLilithPrompt(panel, routerPath, fullPrompt, (output) => {
			conversationHistory += `\nUser: ${finalPrompt}\nLilith: ${output}`;
		});
	});
	///
	///CONTINUE CONVERSATION
	///
	const continueDisposable = vscode.commands.registerCommand('lilith-ai.continue', async () => {

		const editor = vscode.window.activeTextEditor;

		const prompt = conversationHistory
			? `${conversationHistory}\n\nUser: Continue.\nLilith:`
			: "User: Continue.\nLilith:";

		const panel = vscode.window.createWebviewPanel(
			'lilithAI',
			'Lilith-AI',
			vscode.ViewColumn.One,
			{ enableScripts: true }
		);

		const workspacePath = vscode.workspace.workspaceFolders?.[0].uri.fsPath;

		if (!workspacePath) {
			vscode.window.showErrorMessage("No workspace folder opened.");
			return;
		}

		const routerPath = `${workspacePath}\\router.py`;

		const pythonProcess = spawn("python", [routerPath, prompt]);

		let outputData = "";
		let errorData = "";

		pythonProcess.stdout.on("data", (data) => {
			outputData += data.toString();
		});

		pythonProcess.stderr.on("data", (data) => {
			errorData += data.toString();
		});

		pythonProcess.on("close", () => {
			if (errorData) {
				panel.webview.html = getWebviewContent(panel, errorData);
				return;
			}

			const renderedOutput = marked.parse(outputData);
			const formattedOutput = formatChatMessage(prompt, renderedOutput);
			panel.webview.html = getWebviewContent(panel, formattedOutput);
		});
	});

	// Reset Conversation History
	const resetDisposable = vscode.commands.registerCommand('lilith-ai.reset', () => {
		
		conversationHistory = "";
		currentSessionId = Date.now().toString();

		vscode.window.showInformationMessage("Lilith chat reset");
		
	});

	// Activate command
	context.subscriptions.push(
		disposable,
		continueDisposable,
		resetDisposable
	);
}

export function deactivate() {}
