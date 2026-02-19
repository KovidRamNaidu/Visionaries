"""Simple JSON file-based conversation storage."""
import json
import os
import uuid
from typing import List, Dict, Optional
from datetime import datetime

CONV_DIR = "conversations"
os.makedirs(CONV_DIR, exist_ok=True)


def save_conversation(context: str, messages: List, summary: str, title: str = None, user_email: str = None, conversation_id: str = None) -> Dict:
    """Save a conversation to disk and return its metadata."""
    conv_id = conversation_id or uuid.uuid4().hex[:12]
    timestamp = datetime.now().isoformat()

    conversation = {
        "id": conv_id,
        "context": context,
        "title": title or f"{context.capitalize()} Chat",
        "summary": summary,
        "messages": messages,
        "message_count": len(messages),
        "timestamp": timestamp,
        "user_email": user_email or "anonymous",
    }

    filepath = os.path.join(CONV_DIR, f"{conv_id}.json")
    with open(filepath, "w") as f:
        json.dump(conversation, f, indent=2)

    return conversation


def get_all_conversations(user_email: str = None) -> list:
    """Load all saved conversations, optionally filtered by user, sorted newest first."""
    conversations = []
    for filename in os.listdir(CONV_DIR):
        if not filename.endswith(".json"):
            continue
        filepath = os.path.join(CONV_DIR, filename)
        try:
            with open(filepath, "r") as f:
                conv = json.load(f)
                # Filter by user if specified
                if user_email and conv.get("user_email", "anonymous") != user_email:
                    continue
                conversations.append(conv)
        except (json.JSONDecodeError, IOError):
            continue

    conversations.sort(key=lambda c: c.get("timestamp", ""), reverse=True)
    return conversations


def get_conversation(conversation_id: str) -> Optional[dict]:
    filepath = os.path.join(CONV_DIR, f"{conversation_id}.json")
    if not os.path.exists(filepath):
        return None
    try:
        with open(filepath, "r") as f:
            return json.load(f)
    except Exception:
        return None

def delete_conversation(conversation_id: str) -> bool:
    filepath = os.path.join(CONV_DIR, f"{conversation_id}.json")
    try:
        if os.path.exists(filepath):
            os.remove(filepath)
            return True
        return False
    except Exception:
        return False
