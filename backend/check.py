from google import genai
from dotenv import load_dotenv

# Load your API key from the .env file
load_dotenv()

client = genai.Client()

print("\n🔍 AVAILABLE MODELS FOR YOUR KEY:")
for model in client.models.list():
    # We only want to see the fast, vision-capable models
    if "flash" in model.name or "gemini" in model.name:
        print(f"- {model.name}")
print("\n")