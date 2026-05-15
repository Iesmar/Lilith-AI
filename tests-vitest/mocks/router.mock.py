import sys

def main():
    prompt = sys.argv[1] if len(sys.argv) > 1 else ""

    # deterministic rules for tests
    if "Hello" in prompt:
        print("Mock response: Hi there!")
    elif "What can you do" in prompt:
        print("Mock response: I can help you write code.")
    elif "continue" in prompt.lower():
        print("Mock response: continuing conversation...")
    else:
        print(f"Mock response: received -> {prompt}")

if __name__ == "__main__":
    main()