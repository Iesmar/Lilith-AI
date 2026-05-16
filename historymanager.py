import json
from typing import Optional, List, Dict, Any


def append_turn_to_history(
    input_file: str,
    response_file: str,
    history_file: str
) -> Optional[List[Dict[str, Any]]]:

    # Load current input + response
    try:
        with open(input_file, "r", encoding="utf-8") as f:
            prompt_data = json.load(f)

        with open(response_file, "r", encoding="utf-8") as f:
            response_data = json.load(f)

    except FileNotFoundError as e:
        print(f"Error: Missing file - {e}")
        return None

    except json.JSONDecodeError as e:
        print(f"Error: Invalid JSON - {e}")
        return None

    # Load existing history or create new
    try:
        with open(history_file, "r", encoding="utf-8") as f:
            history_log = json.load(f)

        if not isinstance(history_log, list):
            history_log = []

    except FileNotFoundError:
        history_log = []

    except json.JSONDecodeError:
        history_log = []

    # Extract prompt
    if isinstance(prompt_data, dict):
        prompt_content = prompt_data.get("userInstruction", "")
    else:
        prompt_content = str(prompt_data)

    # Extract response
    if isinstance(response_data, dict):
        message = response_data.get("message", {})
        if isinstance(message, dict):
            response_content = message.get("content", "")
        else:
            response_content = ""
    else:
        response_content = str(response_data)

    # Normalize
    prompt_content = str(prompt_content).strip()
    response_content = str(response_content).strip()

    # Validate
    if not prompt_content:
        print("Error: Empty userInstruction")
        return None

    if not response_content:
        print("Error: Empty response content")
        return None

    # Append new turn
    history_log.append({
        "role": "user",
        "content": prompt_content
    })

    history_log.append({
        "role": "assistant",
        "content": response_content
    })

    # Save updated history
    try:
        with open(history_file, "w", encoding="utf-8") as f:
            json.dump(history_log, f, ensure_ascii=False, indent=4)

    except Exception as e:
        print(f"Error saving history: {e}")
        return None

    print(f"Successfully appended conversation turn to {history_file}")

    return history_log


# Example:
# append_turn_to_history("input.json", "response.json", "history.json")