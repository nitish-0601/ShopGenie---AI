import os
import json

from dotenv import load_dotenv
from google import genai


# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing from .env"
    )


# ==========================================
# GEMINI CLIENT
# ==========================================

client = genai.Client(
    api_key=API_KEY
)


# ==========================================
# UNDERSTAND USER SHOPPING QUERY
# ==========================================

def understand_query(user_query):

    print("GEMINI CALL STARTED", flush=True)

    prompt = f"""
You are ShopGenie AI, an intelligent shopping assistant.

Analyze this shopping request:

"{user_query}"

Extract these requirements:

1. category
2. maximum_budget
3. purpose
4. important_preferences

Return ONLY valid JSON using exactly this structure:

{{
    "category": "Laptop",
    "maximum_budget": 60000,
    "purpose": "coding",
    "important_preferences": ["good battery life"]
}}

Rules:

- maximum_budget must be a number.
- If no budget is mentioned, use null.
- If no purpose is mentioned, use null.
- important_preferences must be a list.
- Do not use markdown.
- Do not add explanations.
- Return ONLY JSON.
"""

    print("Sending request to Gemini...", flush=True)

    try:

        # ==========================================
        # GEMINI INTERACTIONS API
        # ==========================================

        interaction = client.interactions.create(
            model="gemini-3.6-flash",
            input=prompt
        )

        print(
            "Gemini response received!",
            flush=True
        )

        # ==========================================
        # GET TEXT RESPONSE
        # ==========================================

        text = interaction.output_text.strip()

        print(
            "Gemini raw response:",
            text,
            flush=True
        )

        # ==========================================
        # REMOVE MARKDOWN JSON FENCES
        # ==========================================

        if text.startswith("```json"):
            text = text[7:]

        elif text.startswith("```"):
            text = text[3:]

        if text.endswith("```"):
            text = text[:-3]

        text = text.strip()

        # ==========================================
        # PARSE JSON
        # ==========================================

        print(
            "Parsing JSON...",
            flush=True
        )

        requirements = json.loads(text)

        print(
            "Parsed requirements:",
            requirements,
            flush=True
        )

        return requirements

    except Exception as e:

        print(
            "GEMINI ERROR:",
            str(e),
            flush=True
        )

        raise

