"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
(0, vitest_1.describe)('execution layer contract', () => {
    (0, vitest_1.test)('sanity check: Node process can spawn child process', async () => {
        const { spawn } = await import('child_process');
        const p = spawn('node', ['-e', 'console.log("ok")']);
        let output = '';
        for await (const chunk of p.stdout) {
            output += chunk.toString();
        }
        (0, vitest_1.expect)(output.trim()).toBe('ok');
    });
});
//# sourceMappingURL=execution.test.js.map