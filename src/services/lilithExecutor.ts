console.log("TS FILE STARTED");
import { spawn } from 'child_process';
import { writeFileSync } from 'fs';
import path from 'path';


console.log("CALLING EXECUTE");
export function executeLilithPrompt(payload: any): Promise<string> {
  console.log("FUNCTION ENTERED");
  return new Promise((resolve, reject) => {
    try {
      // 1. Write input state (single source of truth for Python)
      const inputPath = path.join(process.cwd(), 'data', 'input.json');

      writeFileSync(inputPath, JSON.stringify(payload, null, 2), 'utf-8');
      console.log("INPUT WRITTEN");
      // 2. Trigger Python process (no args needed anymore)
      console.log("SPAWNING PYTHON");
      console.log("TS CWD:", process.cwd());
      const py = spawn('python', ['router.py'], { stdio:'inherit' });

      let aiOutput = '';
      let error = '';
      /*
      py.stdout.on('data', (data) => {
        const msg = data.toString();
        console.log("PYTHON STDOUT:", msg);
        aiOutput += msg;
      });

      py.stderr.on('data', (data) => {
        const msg = data.toString();
        console.log("PYTHON STDERR:", msg);
        error += msg;
      });
      */
      py.on('close', (code) => {
        if (code !== 0) {
          reject(error);
        } else {
          resolve(aiOutput);
        }
      });

    } catch (err: any) {
      reject(err.message || err);
    }
  });
}

const testPayload = {
  config: {
    agents: {
      planner: "x",
      coder: "y",
      reviewer: "z"
    }
  },
  userRequest: {
    prompt: "Say exactly PIPELINE_OK",
    command: "ask"
  },
  history: []
};

executeLilithPrompt(testPayload)
  .then((result) => {
    console.log("TS RESULT:");
    console.log(result);
  })
  .catch((err) => {
    console.error("TS ERROR:");
    console.error(err);
  });