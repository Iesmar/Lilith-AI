import sys
import json
import subprocess
from pathlib import Path
import ollama
from historymanager import append_turn_to_history


def main():
    base = Path("data")

    with open(base / "input.json", "r", encoding="utf-8") as f:
        payload = json.load(f)

    with open(base / "history.json", "r", encoding="utf-8") as f:
        history = json.load(f)

    with open(base / "summary.json", "r", encoding="utf-8") as f:
        summary = json.load(f)

    prompt = prompt_builder(payload)

    response = ollama.chat(
        model = "qwen2.5-coder:7b",
        messages = prompt
    )
    
    with open("data/response.json", "w", encoding="utf-8") as f:
        json.dump(response.model_dump(), f, indent=2, ensure_ascii=False)

    history = append_turn_to_history(
        base/"input.json", 
        base/"response.json", 
        base/"history.json"
        )

    print(history)
    

def prompt_builder(payload):
    prompt = [
        {
            "role": "system",
            "content": "You are a coding assistent. That should clarify code and follow the users instructions, the will be marked clearly for you in two sections USER and CODE:"
        },
        {
            "role": "user",
            "content": (
                "\nUSER:\n"
                + payload["userInstruction"]
                + "\nCODE:\n"
                + payload.get("selectedCode", "")

            )
        }
    ]
    return prompt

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