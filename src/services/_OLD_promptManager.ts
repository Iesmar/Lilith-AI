
// DOCUMENT IS REDUDANT SHOULD REMOVE LATER.

/*
export function buildAskPrompt(
    history: string,
    userPrompt: string,
    selectedCode?: string
): string {

    const finalPrompt = selectedCode
        ? `${userPrompt}\n\`\`\`\nSelected CODE:\n\`\`\`\n\`\`\`\n${selectedCode}\n\`\`\`\n`
        : userPrompt;

    return history
        ? `${history}\n\nUser: ${finalPrompt}\nLilith:`
        : `User: ${finalPrompt}\nLilith:`;
}

export function buildContinuePrompt(history: string): string {
    return history
        ? `${history}\n\nUser: Continue.\nLilith:`
        : `User: Continue.\nLilith:`;
}
*/