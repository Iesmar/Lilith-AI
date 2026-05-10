import * as vscode from 'vscode';
import { spawn } from 'child_process';


import * as fs from 'fs';
import * as path from 'path';

const { marked } = require("marked");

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

		const pythonProcess = spawn("python", [routerPath, finalPrompt]);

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
			panel.webview.html = getWebviewContent(panel, renderedOutput);
		});
		
		
			

	});

	// Activate command
	context.subscriptions.push(disposable);
}

export function deactivate() {}
