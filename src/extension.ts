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
		? `${prompt}\n\n\`\`\`\n\nSelected CODE:\n\`\`\`\n\n${cleanSelection}\n\n\n` //THIS SHOULD NOT WORK BUT IT DOES!!!! there should be \`\`\` after cleanSelection but for some reason the select function in VS Code messes with this.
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
		const pythonProcess = spawn("python", [routerPath, fullPrompt]);

		let outputData = "";
		let errorData = "";

		// Normal AI output
		pythonProcess.stdout.on("data", (data) => {
			outputData += data.toString();
		});

		// Append -error- messages to errorData
		pythonProcess.stderr.on("data", (data) => {
			errorData += data.toString();
		});

		// Send prompt safely
		pythonProcess.stdin.write(finalPrompt);
		pythonProcess.stdin.end();

		
		pythonProcess.on("close", () => {
			// if there are errors or output messages print to webview.
			if (errorData) {
				panel.webview.html = getWebviewContent(panel, errorData);
				return;
			}
			//convert AI response markdown into html,
			console.log("UNMARKED OUTPUT:", outputData);
			const renderedOutput = marked.parse(outputData);
			console.log("MARKED OUTPUT:", renderedOutput); 
			const formattedOutput = formatChatMessage(prompt, renderedOutput);
			panel.webview.html = getWebviewContent(panel, formattedOutput);

			// append output and finalPrompt to conversation history.
			conversationHistory += `\nUser: ${finalPrompt}\nLilith: ${outputData}`;
			console.log("UPDATED HISTORY:", conversationHistory);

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
