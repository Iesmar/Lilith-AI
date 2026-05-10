import * as vscode from 'vscode';
import { spawn } from 'child_process';
import { marked } from 'marked';

import * as fs from 'fs';
import * as path from 'path';


export function activate(context: vscode.ExtensionContext) {

	function getWebviewContent(panel: vscode.WebviewPanel, text: string) {

	const htmlPath = path.join(context.extensionPath, 'ui', 'webview.html');
	const cssPath = path.join(context.extensionPath, 'ui', 'webview.css');

	let html = fs.readFileSync(htmlPath, 'utf8');
	let css = fs.readFileSync(cssPath, 'utf8');

	// inject CSS
	html = html.replace(
		'<link rel="stylesheet" href="webview.css">',
		`<style>${css}</style>`
	);

	// inject output
	html = html.replace(
		'id="output"></div>',
		`id="output">${text}</div>`
	);

	return html;
}

	// Create an output channel for logging
	const output = vscode.window.createOutputChannel("Lilith-AI");

	// Register the main Lilith-AI command
	const disposable = vscode.commands.registerCommand('lilith-ai.askAI', async () => {

		const editor = vscode.window.activeTextEditor;

		if (!editor) {
			vscode.window.showInformationMessage("No active editor");
			return;
		}

		// Grab what is selected
		const selection = editor.selection;
		const selectedText = editor.document.getText(selection);

		// Debug safety check (temporary)
		console.log("Selected text length:", selectedText.length);
		
		if (!selectedText || selectedText.trim().length === 0) {
		vscode.window.showInformationMessage("No code selected (or selection is empty)");
		}

		// Run Lilith-AI with an additional prompt
		const prompt = await vscode.window.showInputBox({
			placeHolder: 'Ask Lilith-AI'
		});

		if (!prompt) {
			return;
		}

		// Combine selection and prompt
		const finalPrompt = selectedText
			? `${prompt}\n\n::::::::::::::\nCODE Selected:\n${selectedText}\n::::::::::::::`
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

		const pythonProcess = spawn("python", [routerPath, finalPrompt]);

		let outputData = "";
		let errorData = "";

		//append -output- messages to errorData
		pythonProcess.stdout.on("data", (data) => {
			errorData += data.toString();
		});
		//append -error- messages to errorData
		pythonProcess.stderr.on("data", (data) => {
		errorData += data.toString();
		});

		pythonProcess.on("close", () => {
			// if there are errors or output messages print to webview.
			if (errorData) {
				panel.webview.html = getWebviewContent(panel, errorData);
				return;
			}
			//convert AI response markdown into html,
			const htmlOutput = marked.parse(outputData); 
			panel.webview.html = getWebviewContent(panel, htmlOutput);
		});
		
			

	});

	// Activate command
	context.subscriptions.push(disposable);
}

export function deactivate() {}
