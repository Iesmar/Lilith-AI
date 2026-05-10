import sys
import requests
from config import OLLAMA_URL, MODELS

def main():
    if len(sys.argv) < 2:
        print("No input provided")
        return
    
    prompt = " ".join(sys.argv[1:]).strip()

    print(f"Your Question to Lilith-AI: {prompt}\n")

    response = route_prompt(prompt)

    print("\n[Lilith-AI]\n")
    print("\n" + "-"*50 + "\n")
    print(response)

def call_model(model, prompt):
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": model,
            "prompt": prompt,
            "stream": False
        }
    )
    return response.json()["response"]


def route_prompt(prompt):
    prompt_lower = prompt.lower()

    brain_keywords = [
        "explain", "teach", "what is", "how does", "concept"
    ]

    coder_keywords = [
        "write", "code", "coding", "fix", "debug",
        "refactor", "implement", "function", "script"
    ]

    # stronger deep reasoning triggers
    deep_keywords = [
        "deep", "in depth", "in-depth", "dive", "architecture",
        "design", "system design", "compare", "analysis", "why"
    ]

    
    if any(word in prompt_lower for word in deep_keywords):
        model = MODELS["deep"]

    elif any(word in prompt_lower for word in coder_keywords):
        model = MODELS["coder"]

    elif any(word in prompt_lower for word in brain_keywords):
        model = MODELS["brain"]

    else:
        model = MODELS["brain"]

    print(f"\n[Using model: {model}]\n")
    return call_model(model, prompt)


if __name__ == "__main__":
    main()