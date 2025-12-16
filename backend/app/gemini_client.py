import json
import requests
from typing import Optional
from app.config import GEMINI_API_KEY


def generate_json_from_text(text: str, model: str = "text-bison-001") -> Optional[dict]:
    """Send text to Google Generative Models API (Gemini) and ask it to return JSON.

    This function expects an API key present in `GEMINI_API_KEY` and will attempt
    to call the REST endpoint. It tries a couple of response shapes to extract
    text and then parse JSON from the model output. Returns None on failure.
    """
    if not GEMINI_API_KEY:
        return None

    endpoint = f"https://generativelanguage.googleapis.com/v1/models/{model}:generateText?key={GEMINI_API_KEY}"

    # Prompt asks model to produce strict JSON only
    prompt = (
        "You are a JSON extractor. Given the following assistant reply, extract a JSON object "
        "with keys (if available): city, temperature, humidity, feels_like, wind_speed, uv_index, aqi, confidence, advice. "
        "Return only valid JSON. If a value is not available, omit the key.\n\nAssistant reply:\n" + text
    )

    payload = {
        "prompt": {"text": prompt},
        "temperature": 0.0,
        "maxOutputTokens": 512,
    }

    try:
        r = requests.post(endpoint, json=payload, timeout=15)
        r.raise_for_status()
        resp = r.json()

        # Try common response shapes
        content = None
        if isinstance(resp, dict):
            # Common Google response may contain 'candidates'
            cands = resp.get("candidates")
            if cands and isinstance(cands, list) and len(cands) > 0:
                first = cands[0]
                content = first.get("content") or first.get("text")

            # Or older/alternate shapes
            if content is None:
                output = resp.get("output")
                if isinstance(output, list):
                    parts = []
                    for item in output:
                        if isinstance(item, dict):
                            # nested content parts
                            cont = item.get("content")
                            if isinstance(cont, list):
                                for c in cont:
                                    if isinstance(c, dict) and "text" in c:
                                        parts.append(c.get("text"))
                            elif "text" in item:
                                parts.append(item.get("text"))
                    if parts:
                        content = "".join(parts)

        if not content:
            return None

        # Try parse JSON from content
        # Sometimes the model may wrap JSON in markdown; find first { ... }
        start = content.find("{")
        end = content.rfind("}")
        if start == -1 or end == -1 or end <= start:
            # fallback: try to load raw content
            try:
                return json.loads(content)
            except Exception:
                return None

        json_str = content[start : end + 1]
        return json.loads(json_str)

    except Exception:
        return None


def rewrite_answer_naturally(answer: str, details: Optional[dict] = None, city: Optional[str] = None, model: str = "text-bison-001") -> Optional[str]:
    """Ask Gemini to rewrite the agent's answer into a detailed, multi-paragraph
    human-friendly weather response. Returns the rewritten text or None on failure.
    """
    if not GEMINI_API_KEY:
        return None

    endpoint = f"https://generativelanguage.googleapis.com/v1/models/{model}:generateText?key={GEMINI_API_KEY}"

    # Build a context block with available structured details
    details_block = ""
    if details:
        parts = []
        if details.get("temperature") is not None:
            parts.append(f"Temperature: {details.get('temperature')}°C")
        if details.get("feels_like") is not None:
            parts.append(f"Feels like: {details.get('feels_like')}°C")
        if details.get("humidity") is not None:
            parts.append(f"Humidity: {details.get('humidity')}%")
        if details.get("wind_speed") is not None:
            parts.append(f"Wind: {details.get('wind_speed')} m/s")
        if details.get("uv_index") is not None:
            parts.append(f"UV index: {details.get('uv_index')}")
        if details.get("aqi") is not None:
            parts.append(f"AQI: {details.get('aqi')}")
        if parts:
            details_block = "\n".join(parts)

    prompt = (
        "You are a helpful, conversational weather assistant. Rewrite the following assistant reply into a clear, multi-paragraph response suitable for showing to an end user. "
        "Start with a one-sentence summary. Then include a 'Current conditions' section using any available metrics, a short 'What to expect' forecast sentence, and a practical 'Advice' section (what to wear / bring). "
        "If a confidence estimate is available, show it at the end. Keep the tone friendly and informative. Use the provided structured metrics when available. Return only plain text (no JSON).\n\n"
        f"City: {city or 'N/A'}\n"
        f"Structured details:\n{details_block}\n\n"
        "Assistant reply:\n" + answer
    )

    payload = {
        "prompt": {"text": prompt},
        "temperature": 0.0,
        "maxOutputTokens": 512,
    }

    try:
        r = requests.post(endpoint, json=payload, timeout=15)
        r.raise_for_status()
        resp = r.json()

        # Extract textual content from common response shapes
        content = None
        if isinstance(resp, dict):
            cands = resp.get("candidates")
            if cands and isinstance(cands, list) and len(cands) > 0:
                first = cands[0]
                content = first.get("content") or first.get("text")

            if content is None:
                output = resp.get("output")
                if isinstance(output, list):
                    parts = []
                    for item in output:
                        if isinstance(item, dict):
                            cont = item.get("content")
                            if isinstance(cont, list):
                                for c in cont:
                                    if isinstance(c, dict) and "text" in c:
                                        parts.append(c.get("text"))
                            elif "text" in item:
                                parts.append(item.get("text"))
                    if parts:
                        content = "".join(parts)

        if not content:
            return None

        return content
    except Exception:
        return None
