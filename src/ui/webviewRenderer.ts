import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';

export function getWebviewContent(
    context: vscode.ExtensionContext,
    text: string
): string {

    const htmlPath = path.join(context.extensionPath, 'ui', 'webview.html');
    const cssPath = path.join(context.extensionPath, 'ui', 'webview.css');

    let html = fs.readFileSync(htmlPath, 'utf8');
    const css = fs.readFileSync(cssPath, 'utf8');

    html = html.replace('{{STYLE}}', css);
    html = html.replace('{{OUTPUT}}', text);

    return html;
}

export function createLilithPanel(): vscode.WebviewPanel {
    return vscode.window.createWebviewPanel(
        'lilithAI',
        'Lilith-AI',
        vscode.ViewColumn.One,
        { enableScripts: true }
    );
}