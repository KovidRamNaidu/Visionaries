
from fastapi import FastAPI, File, UploadFile, HTTPException
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import pypdf
import os
import uuid
import json
import re
import google.generativeai as genai
from groq import Groq
from dotenv import load_dotenv
from conversations import save_conversation, get_all_conversations, get_conversation, delete_conversation
import warnings

# Suppress the deprecation warning for the hackathon
warnings.filterwarnings("ignore", category=FutureWarning)

# Load env vars
load_dotenv()

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ── AI Provider Setup ─────────────────────────────────────────

# Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
GEMINI_MODEL = "gemini-2.5-flash"

# Groq
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY")) if os.getenv("GROQ_API_KEY") else None
GROQ_MODEL = "llama-3.3-70b-versatile"

# Context-aware system prompts for each page
SYSTEM_PROMPTS = {
    "campaigns": (
        "You are an elite AI marketing campaign strategist inside the MarketMind platform. "
        "You help the user create multi-channel marketing campaigns. You think about target audiences, "
        "channels (email, social, ads), messaging, timing, and conversion optimization. "
        "Be concise, strategic, and actionable. Address the user as 'Sir'. Use bullet points when listing strategies."
    ),
    "pitches": (
        "You are an expert AI sales pitch writer inside the MarketMind platform. "
        "You craft personalized cold emails, sales scripts, and outreach sequences. "
        "You understand buyer psychology, objection handling, and persuasive writing. "
        "Be direct, confident, and provide ready-to-use copy. Address the user as 'Sir'."
    ),
    "leads": (
        "You are an AI lead scoring and analysis specialist inside the MarketMind platform. "
        "You help analyze lead data from CSV/TXT/JSON files, score leads based on fit criteria, "
        "identify hot prospects, and recommend outreach priorities. "
        "Be data-driven and precise. Address the user as 'Sir'."
    ),
    "market": (
        "You are a competitive intelligence analyst inside the MarketMind platform. "
        "You help analyze competitors, market trends, industry news, and strategic positioning. "
        "You provide threat assessments, opportunity identification, and counter-strategies. "
        "Be analytical and strategic. Address the user as 'Sir'."
    ),
    "insights": (
        "You are a business strategy consultant inside the MarketMind platform. "
        "You analyze business reports, financial data, marketing metrics, and KPIs. "
        "You identify trends, anomalies, and recommend data-driven actions. "
        "Be insightful and strategic. Address the user as 'Sir'."
    ),
}

DEFAULT_PROMPT = (
    "You are an AI assistant inside the MarketMind platform. "
    "You help with marketing campaigns, sales pitches, lead scoring, market intelligence, and business insights. "
    "Be helpful, concise, and professional. Address the user as 'Sir'."
)


def safe_filename(original: str) -> str:
    """Generate a unique filename to prevent overwrite races."""
    name, ext = os.path.splitext(original)
    return f"{name}_{uuid.uuid4().hex[:8]}{ext}"


# ── Pydantic Models ───────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # "user" or "model"
    text: str

class ChatRequest(BaseModel):
    message: str
    context: str = "default"
    history: List[ChatMessage] = []
    file_context: Optional[str] = None
    company_context: Optional[str] = None
    provider: str = "gemini"  # "gemini" or "groq"

class SaveConversationRequest(BaseModel):
    context: str
    messages: List[ChatMessage]
    title: Optional[str] = None
    user_email: Optional[str] = None
    conversation_id: Optional[str] = None


# ── AI Provider Functions ─────────────────────────────────────

async def chat_gemini(system_prompt: str, history: List[ChatMessage], message: str):
    """Send a chat message via Gemini."""
    gemini_history = []
    for msg in history:
        gemini_history.append({
            "role": msg.role,
            "parts": [msg.text]
        })

    model = genai.GenerativeModel(
        GEMINI_MODEL,
        system_instruction=system_prompt
    )

    chat_session = model.start_chat(history=gemini_history)
    response = chat_session.send_message(message)
    return response.text


async def chat_groq(system_prompt: str, history: List[ChatMessage], message: str):
    """Send a chat message via Groq."""
    if not groq_client:
        raise Exception("Groq API key not configured. Add GROQ_API_KEY to your .env file.")

    messages = [{"role": "system", "content": system_prompt}]

    for msg in history:
        role = "assistant" if msg.role == "model" else "user"
        messages.append({"role": role, "content": msg.text})

    messages.append({"role": "user", "content": message})

    response = groq_client.chat.completions.create(
        model=GROQ_MODEL,
        messages=messages,
        temperature=0.7,
        max_tokens=4096,
    )

    return response.choices[0].message.content


# ── Endpoints ─────────────────────────────────────────────────

@app.get("/")
def read_root():
    return {"message": "MarketMind API is running 🚀"}


@app.get("/providers")
def get_providers():
    """Return available AI providers."""
    providers = [{"id": "gemini", "name": "Gemini 2.5 Flash", "available": bool(os.getenv("GEMINI_API_KEY"))}]
    providers.append({"id": "groq", "name": "Llama 3.3 70B (Groq)", "available": bool(os.getenv("GROQ_API_KEY"))})
    return providers


class MarketIntelRequest(BaseModel):
    company_name: str
    industry: str
    product_description: Optional[str] = None
    target_audience: Optional[str] = None




class CampaignRequest(BaseModel):
    product_name: Optional[str] = None
    target_audience: Optional[str] = None
    goal: Optional[str] = None
    auto_mode: bool = False
    chat_context: Optional[str] = None
    user_email: Optional[str] = None

@app.post("/generate-campaigns")
async def generate_campaigns(request: CampaignRequest):
    """Generate 3 marketing campaign strategies using AI. Supports auto-generation from uploaded context or chat."""
    import json
    import glob

    context_text = ""
    
    # 1. Chat Context (Highest Priority)
    if request.chat_context:
        context_text += f"\n\nContext from User Chat:\n{request.chat_context}\n"

    # 2. File Context (If auto_mode is on)
    if request.auto_mode:
        # Try to find the latest uploaded file for context
        try:
            files = sorted(glob.glob(os.path.join(UPLOAD_DIR, "*")), key=os.path.getmtime, reverse=True)
            if files:
                latest_file = files[0]
                with open(latest_file, "r", errors="ignore") as f:
                    content = f.read()
                    # Limit context to first 2000 chars
                    context_text += f"\nContext from uploaded file ({os.path.basename(latest_file)}):\n{content[:2000]}"
            else:
                if not request.chat_context:
                    context_text += "\nNo uploaded files found. Assume a high-growth SaaS startup context."
        except Exception as e:
            print(f"Error reading upload context: {e}")
            if not request.chat_context:
                context_text += "\nError reading files. Assume a generic tech product."

    # Construct Prompt
    base_prompt = f"""You are an elite marketing strategist. Generate 3 distinct marketing campaign ideas."""
    
    if request.auto_mode or request.chat_context:
        prompt = f"""{base_prompt}
        
I will provide you with context (from chat history or files).
Analyze the context to determine the Product, Audience, and Goal automatically.

{context_text}

Return a JSON object with exactly this structure:
{{
  "campaigns": [
    {{
      "id": 1,
      "title": "<Catchy Campaign Name>",
      "type": "Email|Social|Ads|Content|In-App",
      "status": "Draft",
      "conversion": "—",
      "summary": "<2-3 sentence strategic summary explaining the angle and why it works for this audience.>",
      "channels": ["<channel1>", "<channel2>"]
    }},
    ...
  ]
}}
IMPORTANT: Return ONLY valid JSON. No markdown."""
    else:
        prompt = f"""{base_prompt}
        
Product: {request.product_name}
Target Audience: {request.target_audience}
Goal: {request.goal}

Return a JSON object with exactly this structure:
{{
  "campaigns": [
    {{
      "id": 1,
      "title": "<Catchy Campaign Name>",
      "type": "Email|Social|Ads|Content|In-App",
      "status": "Draft",
      "conversion": "—",
      "summary": "<2-3 sentence strategic summary explaining the angle and why it works for this audience.>",
      "channels": ["<channel1>", "<channel2>"]
    }},
    ...
  ]
}}
IMPORTANT: Return ONLY valid JSON. No markdown."""

    try:
        if not groq_client:
             raise Exception("Groq API key not configured.")

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are a marketing AI. Respond with VALID JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1500,
        )
        text = response.choices[0].message.content.strip()
        
        # Clean markdown - handles ```json ... ``` or just ``` ... ```
        if "```" in text:
            import re
            match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
            if match:
                text = match.group(1).strip()
            else:
                text = text.replace("```json", "").replace("```", "").strip()
        
        data = json.loads(text.strip())

        # Save to history
        try:
            summary = request.goal or f"Campaigns for {request.product_name}" if request.product_name else "Auto-generated Campaigns"
            user_msg = f"Generate campaigns for {request.product_name}, Audience: {request.target_audience}, Goal: {request.goal}"
            if request.auto_mode:
                user_msg = "Auto-generate campaigns based on context."
            elif request.chat_context:
                user_msg = "Generate campaigns based on chat context."
                
            messages = [
                {"role": "user", "text": user_msg},
                {"role": "model", "text": json.dumps(data, indent=2)}
            ]
            save_conversation(
                context="campaigns",
                messages=messages,
                summary=f"Generated {len(data.get('campaigns', []))} Campaigns",
                title="Campaign Generation",
                user_email=request.user_email
            )
        except Exception as save_err:
            print(f"Failed to save campaign generation: {save_err}")

        return data

    except Exception as e:
        print(f"Campaign Generation Error: {e}")
        return {
            "campaigns": [
                {
                    "id": 1, 
                    "title": "AI Generation Failed", 
                    "type": "System", 
                    "status": "Error", 
                    "conversion": "0%",
                    "summary": "Could not generate campaigns. Please check API key.",
                    "channels": []
                }
            ]
        }



class PitchRequest(BaseModel):
    product_name: Optional[str] = None
    target_persona: Optional[str] = None
    tone: Optional[str] = "Professional"
    auto_mode: bool = False
    chat_context: Optional[str] = None
    user_email: Optional[str] = None

@app.post("/generate-pitches")
async def generate_pitches(request: PitchRequest):
    """Generate 3 sales pitches using AI. Supports auto-generation or chat context."""
    import json
    import glob

    context_text = ""
    
    # 1. Chat Context (Highest Priority)
    if request.chat_context:
        context_text += f"\n\nContext from User Chat:\n{request.chat_context}\n"

    # 2. File Context (If auto_mode is on)
    if request.auto_mode:
        try:
            files = sorted(glob.glob(os.path.join(UPLOAD_DIR, "*")), key=os.path.getmtime, reverse=True)
            if files:
                latest_file = files[0]
                with open(latest_file, "r", errors="ignore") as f:
                    content = f.read()
                    context_text += f"\nContext from uploaded file ({os.path.basename(latest_file)}):\n{content[:2000]}"
            else:
                if not request.chat_context:
                    context_text += "No uploaded files found. Assume a B2B SaaS context."
        except Exception as e:
            print(f"Error reading upload context: {e}")
            if not request.chat_context:
                context_text += "Error reading files. Assume generic context."

    base_prompt = f"""You are a top-tier sales copywriter. Write 3 distinct outreach messages (Email or LinkedIn)."""
    
    if request.auto_mode or request.chat_context:
        prompt = f"""{base_prompt}
        
I will provide you with context (chat history or files). Infer the Product and Target Persona automatically.

{context_text}

Return a JSON object with exactly this structure:
{{
  "pitches": [
    {{
      "id": 1,
      "title": "<Target Persona> - <Angle>",
      "tone": "<Tone used>",
      "status": "Draft",
      "summary": "<1 sentence summary of the hook>",
      "content": "<The partial email body...>"
    }},
    ...
  ]
}}
IMPORTANT: Return ONLY valid JSON. No markdown."""
    else:
        prompt = f"""{base_prompt}
        
Product: {request.product_name}
Target Persona: {request.target_persona}
Tone: {request.tone}

Return a JSON object with exactly this structure:
{{
  "pitches": [
    {{
      "id": 1,
      "title": "{request.target_persona} - <Angle>",
      "tone": "{request.tone}",
      "status": "Draft",
      "summary": "<1 sentence summary of the hook>",
      "content": "<The partial email body...>"
    }},
    ...
  ]
}}
IMPORTANT: Return ONLY valid JSON. No markdown."""

    try:
        if not groq_client:
             raise Exception("Groq API key not configured.")

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are a sales AI. Respond with VALID JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1500,
        )
        text = response.choices[0].message.content.strip()
        
        # Clean markdown - handles ```json ... ``` or just ``` ... ```
        if "```" in text:
            import re
            match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
            if match:
                text = match.group(1).strip()
            else:
                text = text.replace("```json", "").replace("```", "").strip()
        
        data = json.loads(text.strip())

        # Save to history
        try:
            user_msg = f"Draft pitches for {request.product_name}, Persona: {request.target_persona}, Tone: {request.tone}"
            if request.auto_mode:
                user_msg = "Auto-generate pitches based on context."
            elif request.chat_context:
                user_msg = "Generate pitches based on chat context."
                
            messages = [
                {"role": "user", "text": user_msg},
                {"role": "model", "text": json.dumps(data, indent=2)}
            ]
            save_conversation(
                context="pitches",
                messages=messages,
                summary=f"Generated {len(data.get('pitches', []))} Pitches",
                title="Pitch Generation",
                user_email=request.user_email
            )
        except Exception as save_err:
            print(f"Failed to save pitch generation: {save_err}")

        return data

    except Exception as e:
        print(f"Pitch Generation Error: {e}")
        return {
            "pitches": [
                {
                    "id": 1, 
                    "title": "AI Generation Failed", 
                    "tone": "Error", 
                    "status": "Error", 
                    "summary": "Could not generate pitches.",
                    "content": "Please check backend logs."
                }
            ]
        }


def fetch_google_news(query: str, num_results: int = 3):
    """Fetch real news from Google News RSS — free, no API key, real URLs."""
    import urllib.request
    import urllib.parse
    import xml.etree.ElementTree as ET
    from datetime import datetime, timezone

    encoded = urllib.parse.quote(query)
    url = f"https://news.google.com/rss/search?q={encoded}&hl=en&gl=US&ceid=US:en"

    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            xml_data = resp.read().decode("utf-8")

        root = ET.fromstring(xml_data)
        items = root.findall(".//item")

        news = []
        for i, item in enumerate(items[:num_results]):
            title = item.findtext("title", "")
            link = item.findtext("link", "#")
            pub_date = item.findtext("pubDate", "")
            source = item.findtext("source", "")
            description = item.findtext("description", "")

            # Parse relative time
            time_str = "recently"
            if pub_date:
                try:
                    from email.utils import parsedate_to_datetime
                    dt = parsedate_to_datetime(pub_date)
                    now = datetime.now(timezone.utc)
                    diff = now - dt
                    if diff.days > 0:
                        time_str = f"{diff.days}d ago"
                    elif diff.seconds > 3600:
                        time_str = f"{diff.seconds // 3600}h ago"
                    else:
                        time_str = f"{diff.seconds // 60}m ago"
                except:
                    time_str = pub_date[:16]

            # Clean HTML from description
            import re
            clean_desc = re.sub(r"<[^>]+>", "", description).strip()
            if len(clean_desc) > 200:
                clean_desc = clean_desc[:200] + "…"

            news.append({
                "id": i + 1,
                "title": title.rsplit(" - ", 1)[0] if " - " in title else title,
                "source": source or (title.rsplit(" - ", 1)[-1] if " - " in title else "News"),
                "time": time_str,
                "summary": clean_desc or f"Latest news about {query}.",
                "url": link,
            })

        return news
    except Exception as e:
        print(f"Google News RSS error: {e}")
        return []



@app.post("/market-intel")
async def get_market_intel(request: MarketIntelRequest):
    """Use AI for competitors/trends + Google News RSS for real news with working links."""
    import json
    import asyncio

    # ── 1. Fetch REAL news from Google News RSS (free, real URLs) ──
    search_query = f"{request.industry} {request.company_name} market"
    # Run synchronous urllib in a thread to avoid blocking the event loop
    news_data = await asyncio.to_thread(fetch_google_news, search_query, num_results=4)

    # ── 2. Use AI only for competitors + trends (no news) ──
    try:
        # Prepare news context for the AI
        news_titles = [n['title'] for n in news_data]
        news_context = "\n".join([f"- {t}" for t in news_titles]) if news_titles else "No recent news found."

        prompt = f"""You are a market research analyst. Based on the following company profile and REAL news headlines, provide competitor analysis and trend insights.

Company: {request.company_name}
Industry: {request.industry}
{f'Product: {request.product_description}' if request.product_description else ''}
{f'Target Audience: {request.target_audience}' if request.target_audience else ''}

Recent News Headlines:
{news_context}

Return a JSON object with exactly this structure (no markdown, no code fences, just raw JSON):
{{
  "competitors": [
    {{"id": 1, "name": "<real company name>", "trend": "Rising|Stable|Declining", "segment": "<their market segment>"}},
    {{"id": 2, "name": "<real company name>", "trend": "Rising|Stable|Declining", "segment": "<their market segment>"}},
    {{"id": 3, "name": "<real company name>", "trend": "Rising|Stable|Declining", "segment": "<their market segment>"}},
    {{"id": 4, "name": "<real company name>", "trend": "Rising|Stable|Declining", "segment": "<their market segment>"}}
  ],
  "topTrend": "<the single most important trend based on the news above>",
  "marketShift": "Bullish|Bearish|Stable"
}}

IMPORTANT:
1. Use REAL company names and REAL industry trends.
2. Analyze the 'Recent News Headlines' to determine 'marketShift' and 'topTrend'. If news is positive, set Bullish; if negative, Bearish.
3. Do not make up fake companies."""

        if not groq_client:
            raise Exception("Groq API key not configured. Add GROQ_API_KEY to your .env file.")

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": "You are a market research analyst. You MUST respond with ONLY valid JSON — no markdown, no code fences, no explanation. Just the raw JSON object."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1000,
        )
        text = response.choices[0].message.content.strip()

        # Clean up any markdown code fences
        if text.startswith("```"):
            text = text.split("\n", 1)[1]
        if text.endswith("```"):
            text = text.rsplit("```", 1)[0]
        text = text.strip()

        ai_data = json.loads(text)

    except Exception as e:
        print(f"AI competitor analysis error: {e}")
        ai_data = {
            "competitors": [],
            "topTrend": "Unable to analyze — check API key",
            "marketShift": "Stable"
        }

    # ── 3. Merge: AI competitors/trends + real Google News ──
    return {
        "competitors": ai_data.get("competitors", []),
        "news": news_data,
        "topTrend": ai_data.get("topTrend", "Analyzing…"),
        "marketShift": ai_data.get("marketShift", "Stable"),
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    """Universal chat endpoint — sends message to selected AI provider with context-aware system prompt."""
    try:
        system_prompt = SYSTEM_PROMPTS.get(request.context, DEFAULT_PROMPT)

        # Add company context to system prompt if available
        if request.company_context:
            system_prompt += f"\n\nIMPORTANT COMPANY CONTEXT — always keep this in mind and tailor responses accordingly: {request.company_context}"

        # Add file context to system prompt if available
        if request.file_context:
            system_prompt += f"\n\nThe user has uploaded the following file(s): {request.file_context}. Reference them when relevant."

        # Route to the selected provider
        if request.provider == "groq":
            response_text = await chat_groq(system_prompt, request.history, request.message)
        else:
            response_text = await chat_gemini(system_prompt, request.history, request.message)

        return {
            "response": response_text,
            "context": request.context,
            "provider": request.provider,
        }

    except Exception as e:
        error_str = str(e)
        print(f"AI API error ({request.provider}): {e}")
        # Detect rate limit errors
        if "429" in error_str or "ResourceExhausted" in error_str or "rate" in error_str.lower():
            raise HTTPException(status_code=429, detail="API rate limit reached. Please try again in a moment.")
        raise HTTPException(status_code=500, detail=f"AI processing error: {error_str}")


@app.post("/chat/save")
async def save_chat(request: SaveConversationRequest):
    """Save a conversation and generate AI summary."""
    try:
        # ── Zero-cost Smart NLP: extract title & summary without any API call ──
        import re
        from collections import Counter

        user_messages = [m.text for m in request.messages if m.role == "user"]
        ai_messages = [m.text for m in request.messages if m.role != "user"]
        all_text = " ".join(m.text for m in request.messages)

        # ─── Keyword extraction ───
        STOP_WORDS = {
            "i", "me", "my", "we", "our", "you", "your", "he", "she", "it", "they",
            "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
            "have", "has", "had", "do", "does", "did", "will", "would", "could",
            "should", "can", "may", "might", "shall", "to", "of", "in", "for",
            "on", "with", "at", "by", "from", "as", "into", "about", "between",
            "and", "but", "or", "not", "no", "so", "if", "then", "than", "that",
            "this", "what", "which", "who", "how", "when", "where", "there",
            "here", "all", "some", "any", "each", "just", "also", "very", "much",
            "more", "most", "too", "really", "please", "thanks", "thank", "hi",
            "hello", "hey", "ok", "okay", "sure", "yeah", "yes", "no", "well",
            "like", "know", "think", "want", "need", "get", "got", "make", "go",
            "see", "tell", "me", "help", "use", "try", "let", "give", "take",
        }

        words_clean = re.findall(r"[a-zA-Z]{3,}", all_text.lower())
        keywords = [w for w in words_clean if w not in STOP_WORDS]
        top_keywords = [w for w, _ in Counter(keywords).most_common(5)]

        # ─── Smart Title ───
        title = request.title
        if not title:
            first_msg = user_messages[0] if user_messages else "Untitled Chat"
            # Clean up the first message for a title
            clean = re.sub(r"[^\w\s]", "", first_msg).strip()
            title_words = [w for w in clean.split() if w.lower() not in STOP_WORDS]
            if title_words:
                title = " ".join(title_words[:5]).title()
            else:
                # Fallback: just use first few words
                title = " ".join(clean.split()[:5]).title()
            if not title:
                title = "Chat Conversation"

        # ─── Smart Summary ───
        num_turns = len(request.messages)
        topic_str = ", ".join(top_keywords[:3]) if top_keywords else "general topics"

        parts = []
        # What the user asked about
        if user_messages:
            first_q = user_messages[0].strip()
            if len(first_q) > 100:
                # Find a natural break point
                cut = first_q[:100].rfind(" ")
                first_q = first_q[:cut if cut > 50 else 100] + "…"
            parts.append(f"Discussed {topic_str}")
            if len(user_messages) > 1:
                parts.append(f"across {len(user_messages)} questions")

        # What the AI covered
        if ai_messages:
            first_resp = ai_messages[0].strip()
            # Extract the first meaningful sentence from AI response
            sentences = re.split(r"[.!?\n]", first_resp)
            first_sentence = next((s.strip() for s in sentences if len(s.strip()) > 20), None)
            if first_sentence:
                if len(first_sentence) > 120:
                    first_sentence = first_sentence[:120] + "…"
                parts.append(f"AI covered: {first_sentence}")

        summary = ". ".join(parts) + f" ({num_turns} messages)" if parts else "Empty conversation."

        # Save to disk
        messages_dict = [{"role": m.role, "text": m.text} for m in request.messages]
        conversation = save_conversation(
            context=request.context,
            messages=messages_dict,
            summary=summary,
            title=title,
            user_email=request.user_email,
            conversation_id=request.conversation_id,
        )

        return conversation

    except Exception as e:
        print(f"Save error: {e}")
        # Still save even if summary generation fails
        messages_dict = [{"role": m.role, "text": m.text} for m in request.messages]
        conversation = save_conversation(
            context=request.context,
            messages=messages_dict,
            summary="Conversation saved (summary unavailable).",
            title=request.title or f"{request.context.capitalize()} Chat",
            user_email=request.user_email,
            conversation_id=request.conversation_id,
        )
        return conversation


@app.get("/conversations")
async def list_conversations(user_email: str = None):
    """Return all saved conversations for the history page, optionally filtered by user."""
    return get_all_conversations(user_email=user_email)


@app.get("/conversations/{conversation_id}")
async def get_single_conversation(conversation_id: str):
    convo = get_conversation(conversation_id)
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return convo

@app.delete("/conversations/{conversation_id}")
async def delete_conversation_endpoint(conversation_id: str):
    success = delete_conversation(conversation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found or could not be deleted")
    return {"status": "success", "message": "Conversation deleted"}

@app.post("/upload/pdf")
async def upload_pdf(files: List[UploadFile] = File(...), type: Optional[str] = None):
    results = []
    for file in files:
        if not file.filename.lower().endswith(".pdf"):
            continue

        unique_name = safe_filename(file.filename)
        file_path = os.path.join(UPLOAD_DIR, unique_name)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Try to analyze with Gemini
        analysis = "File uploaded successfully."
        structured_data = {}
        try:
            uploaded_file = genai.upload_file(file_path)
            model = genai.GenerativeModel(GEMINI_MODEL)
            
            # Prompt 1: Narrative Summary
            response = model.generate_content([
                "Analyze this PDF document. Provide a brief summary of its contents, key data points, and any notable findings. Be concise.",
                uploaded_file
            ])
            analysis = response.text

            # Prompt 2: Structured Data for UI
            if type == "feedback":
                structured_prompt = """
                Analyze customer feedback in this document and format it as JSON.
                Look for:
                1. Overall Sentiment Score (0-100)
                2. Sentiment Breakdown (Positive/Neutral/Negative percentage and count)
                3. Top Theme Clusters (label, count, and overall sentiment for that theme)
                4. Recent Feedback Samples (text, source, sentiment, rating, timestamp estimate)
                5. AI-Generated Action Items (title, description, priority: high/medium/low, projected impact)

                Output format MUST be strictly JSON:
                {
                    "overall_sentiment_score": 78,
                    "sentiment_breakdown": {
                        "positive": {"percent": 64, "count": 1280},
                        "neutral": {"percent": 22, "count": 440},
                        "negative": {"percent": 14, "count": 280}
                    },
                    "themes": [
                        {"label": "Fast Delivery", "count": 342, "sentiment": "positive"},
                        ... (at least 5-10 clusters)
                    ],
                    "recent_feedback": [
                        {"text": "Sample feedback text", "source": "Source name", "sentiment": "positive", "rating": 5, "timestamp": "2h ago"},
                        ... (at least 5 samples)
                    ],
                    "action_items": [
                        {"title": "Action title", "description": "What to do", "priority": "high", "impact": "Projected result"},
                        ... (at least 3 items)
                    ]
                }
                If data is missing, provide reasonable estimates based on the document's tone and context.
                """
            elif type == "leads":
                structured_prompt = """
                Analyze leads data in this document and format it as JSON.
                Look for:
                1. Scored Lead List (name, score 0-100, industry, intent: High/Medium/Low, summary: 1-2 sentences)
                2. Summary Stats (total_leads, average_score, hot_leads_count: score > 90)

                Output format MUST be strictly JSON:
                {
                    "stats": {
                        "total_leads": 45,
                        "average_score": 72,
                        "hot_leads_count": 8
                    },
                    "leads": [
                        {
                            "id": 1,
                            "name": "Acme Inc.",
                            "score": 98,
                            "industry": "SaaS",
                            "intent": "High",
                            "summary": "Perfect ICP match. Recent funding and active hiring in marketing."
                        },
                        ... (at least 10 leads)
                    ]
                }
                If data is missing, provide reasonable estimates based on the document's content.
                """
            elif type == "journey":
                structured_prompt = """
                Analyze the customer journey/funnel in this document and format it as JSON.
                Look for:
                1. Funnel Stages (Awareness, Consideration, Decision, Retention)
                2. Conversion Stats (visitors, conversion %, drop-off % for each stage)
                3. Global Stats (avg_touchpoints, conversion_probability, churn_risk: Low/Medium/High)
                4. Next Best Actions (title, description, urgency: high/medium/low, projected impact)

                Output format MUST be strictly JSON:
                {
                    "stats": {
                        "avg_touchpoints": 4.7,
                        "conversion_prob": "18.9%",
                        "churn_risk": "Low"
                    },
                    "stages": [
                        {
                            "id": "awareness",
                            "label": "Awareness",
                            "visitors": 10000,
                            "conversion": 62,
                            "dropOff": 38,
                            "description": "Social media, ads, organic search",
                            "actions": ["Blog posts", "Social ads", "SEO content"]
                        },
                        ... (provide exactly 4 stages matching these IDs: awareness, consideration, decision, retention)
                    ],
                    "next_best_actions": [
                        {"title": "Launch Retargeting", "description": "Target visitors who dropped off", "urgency": "high", "impact": "+15% conversion"},
                        ... (at least 3 actions)
                    ]
                }
                If data is missing, provide reasonable estimates based on the document's content.
                """
            elif type == "revenue":
                structured_prompt = """
                Extract revenue data from this document and format it as JSON.
                Look for: 
                1. Current MRR (Monthly Recurring Revenue)
                2. Annual Growth Rate (%)
                3. Projected Quarterly Revenue
                4. Monthly Revenue data for the last 12 months (or projected next 12) for 3 scenarios: Optimistic, Baseline, Conservative.
                5. Key Revenue Drivers (with label, value, and trend).

                Output format MUST be strictly JSON:
                {
                    "current_mrr": "$123K",
                    "annual_growth": "+15%",
                    "quarterly_revenue": "$450K",
                    "scenarios": {
                        "optimistic": {"data": [60, 65, ... 12 values]},
                        "baseline": {"data": [55, 60, ... 12 values]},
                        "conservative": {"data": [50, 52, ... 12 values]}
                    },
                    "drivers": [
                        {"label": "New Sales", "value": "+$20K", "trend": "+10%", "trendUp": true},
                        ...
                    ]
                }
                If data is missing, provide reasonable estimates based on the document's tone and context.
                """
            else:
                # Default behavior (Generic Summary)
                structured_prompt = "Extract key metrics and data points from this document and format as JSON."
            json_response = model.generate_content([structured_prompt, uploaded_file])
            json_text = json_response.text
            
            # Clean JSON markdown - handle various code fence cases
            if "```" in json_text:
                import re
                match = re.search(r"```(?:json)?\s*(.*?)\s*```", json_text, re.DOTALL)
                if match:
                    json_text = match.group(1).strip()
                else:
                    # Fallback cleanup
                    json_text = json_text.replace("```json", "").replace("```", "").strip()
            
            try:
                structured_data = json.loads(json_text)
            except json.JSONDecodeError:
                # Last resort cleanup: try to find anything that looks like a JSON object
                import re
                match = re.search(r"\{.*\}", json_text, re.DOTALL)
                if match:
                    structured_data = json.loads(match.group(0))
                else:
                    raise

        except Exception as e:
            analysis = f"File uploaded. AI analysis partially failed. ({str(e)[:50]})"
            print(f"Gemini analysis error: {e}")
            # Ensure structured_data remains a valid dict even on failure
            if not structured_data:
                structured_data = {}

        results.append({
            "filename": file.filename,
            "stored_as": unique_name,
            "status": "success",
            "message": analysis,
            "analysis_mode": "native_multimodal",
            "structured_data": structured_data
        })

        # Extract text for context (using pypdf)
        text_content = ""
        try:
            reader = pypdf.PdfReader(file_path)
            for page in reader.pages:
                text_content += page.extract_text() + "\n"
        except Exception as e:
            text_content = f"Error extracting text: {e}"
            print(f"pypdf extraction error: {e}")

        # Ensure index exists before assignment (safety check)
        if results:
            results[-1]["text_content"] = text_content

    return results


@app.post("/upload/leads")
async def upload_leads(file: UploadFile = File(...)):
    if not (file.filename.endswith(".csv") or file.filename.endswith(".txt") or file.filename.endswith(".json")):
        raise HTTPException(status_code=400, detail="File must be CSV, TXT, or JSON")

    unique_name = safe_filename(file.filename)
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Read file content for AI analysis
    leads_summary = "Leads file processed."
    leads_count = 0
    hot_leads = 0

    try:
        with open(file_path, "r") as f:
            content = f.read()

        # Count lines as approximate lead count (minus header)
        lines = content.strip().split("\n")
        leads_count = max(len(lines) - 1, 0)

        model = genai.GenerativeModel(GEMINI_MODEL)
        response = model.generate_content(
            f"Analyze this leads data. How many leads are there? Identify high-value leads (hot leads). "
            f"Give a brief summary. Respond in JSON format with keys: leads_count, hot_leads_count, summary.\n\n"
            f"Data (first 3000 chars):\n{content[:3000]}"
        )
        leads_summary = response.text

    except Exception as e:
        leads_summary = f"File processed. ({str(e)[:50]})"

    return {
        "filename": file.filename,
        "stored_as": unique_name,
        "status": "success",
        "message": leads_summary,
        "leads_processed": leads_count,
        "hot_leads": hot_leads
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
