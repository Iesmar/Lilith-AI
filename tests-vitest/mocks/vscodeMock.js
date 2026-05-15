export const window = {
	createOutputChannel: () => ({
		appendLine: () => {},
		show: () => {}
	}),
	showInformationMessage: () => {},
	showErrorMessage: () => {},
	showInputBox: async () => 'test'
};

export const workspace = {
	workspaceFolders: [
		{ uri: { fsPath: '/mock/workspace' } }
	]
};

export const ViewColumn = {
	One: 1,
	Two: 2,
	Three: 3
};

export default {
	window,
	workspace,
	ViewColumn
};