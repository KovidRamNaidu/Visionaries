"""Quick test to verify the Gemini API key works."""
import google.generativeai as genai
from dotenv import load_dotenv
import os

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
print(f"API Key found: {'Yes' if api_key else 'No'}")
print(f"Key prefix: {api_key[:10]}..." if api_key else "No key")

genai.configure(api_key=api_key)

try:
    model = genai.GenerativeModel("gemini-2.5-flash")
    response = model.generate_content("Say 'Hello Sir, Aika is online!' in one sentence.")
    print(f"\n✅ SUCCESS! Gemini responded:")
    print(response.text)
except Exception as e:
    print(f"\n❌ ERROR: {e}")
