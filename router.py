import sys
import json
import subprocess
from pathlib import Path


def main():
    print("PYTHON_ENTRY", flush=True)
    base = Path("data")

    with open(base / "input.json", "r", encoding="utf-8") as f:
        payload = json.load(f)

    with open(base / "history.json", "r", encoding="utf-8") as f:
        history = json.load(f)

    with open(base / "summary.json", "r", encoding="utf-8") as f:
        summary = json.load(f)

    prompt = payload["userRequest"]["prompt"]
    print("BEFORE_OLLAMA", flush=True)
    result = subprocess.run(
        ["ollama", "run", "qwen2.5-coder:7b", "Say exactly PIPELINE_OK"],
        capture_output = True,
        text = True
    )
    print("AFTER_OLLAMA", flush=True)
    #result = route(payload["userRequest"], history, payload["config"])
    print(result)
    print(result.stdout.strip())


def route(user_request, history, config):
    command = user_request.get("command", "ask")
    prompt = user_request["prompt"]

    if command == "ask":
        return handle_ask(prompt, config)

    if command == "continue":
        return handle_continue(prompt, history, config)

    # ALWAYS fallback so nothing silently breaks
    return handle_ask(prompt, config)


def handle_ask(prompt, config):
    plan = planner(prompt, config)
    code = coder(plan, config)
    review = reviewer(code, config)

    return f"""
====================
ASK PIPELINE
====================

[PLAN]
{plan}

[CODE]
{code}

[REVIEW]
{review}
"""


def handle_continue(prompt, history, config):
    last = history[-1]["content"] if history else ""
    combined = last + "\n" + prompt

    plan = planner(combined, config)
    code = coder(plan, config)

    return f"""
====================
CONTINUE PIPELINE
====================

[INPUT]
{combined}

[PLAN]
{plan}

[CODE]
{code}
"""


# --- STUBS (keep simple for now) ---

def planner(prompt, config):
    return f"PLANNED({config['agents']['planner']}): {prompt}"


def coder(plan, config):
    return f"CODED({config['agents']['coder']}): {plan}"


def reviewer(code, config):
    return f"REVIEWED({config['agents']['reviewer']}): {code}"


if __name__ == "__main__":
    main()