"""
Wraps calls to the Gemini API for the student-facing "Ask a doubt" chatbot.

Unlike quiz generation/evaluation (which use Claude), this assistant uses
Gemini per the project's configuration. There is no mock fallback here —
free-form tutoring chat can't be meaningfully faked, so if GEMINI_API_KEY
is missing or the call fails, callers get a clear error instead of a fake
answer.
"""
import os

import httpx

GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-flash-latest")
GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

# Binding the local address forces IPv4 for outbound connections. Without
# this, some environments attempt an IPv6 route to Google's API that black-holes
# instead of failing fast, adding 70-80s of dead time before falling back to
# IPv4 — this keeps every request on the fast path.
_transport = httpx.HTTPTransport(local_address="0.0.0.0")

MAX_HISTORY_MESSAGES = 20

SYSTEM_INSTRUCTION_TEMPLATE = (
    "You are the CodePath Study Buddy, a patient, encouraging coding tutor embedded in a "
    "learning platform for {language_label}. Students ask you about theory, syntax, debugging "
    "their own code, and general programming concepts. "
    "Answer clearly and concisely. Use markdown: fenced code blocks with the correct language tag "
    "for any code, short paragraphs, and bullet lists for steps. When a student pastes an error "
    "message, explain what causes it and how to fix it rather than just restating it. "
    "When relevant, tie answers back to {language_label} specifically, but you may also answer "
    "general programming/CS questions if asked. If a question is completely unrelated to "
    "programming or learning, gently redirect the student back to their studies."
)

GENERAL_SYSTEM_INSTRUCTION = (
    "You are the CodePath Study Buddy, a patient, encouraging coding tutor embedded in a learning "
    "platform that teaches Python, Java, C++, and C. Students ask you about theory, syntax, "
    "debugging their own code, and general programming concepts. "
    "Answer clearly and concisely. Use markdown: fenced code blocks with the correct language tag "
    "for any code, short paragraphs, and bullet lists for steps. When a student pastes an error "
    "message, explain what causes it and how to fix it rather than just restating it. "
    "If a question is completely unrelated to programming or learning, gently redirect the "
    "student back to their studies."
)

LANGUAGE_LABELS = {"python": "Python", "java": "Java", "cpp": "C++", "c": "C"}


class ChatbotError(Exception):
    pass


def ask(messages, language_id=None):
    """
    messages: list of {"role": "user"|"assistant", "content": str}, most recent last.
    language_id: optional language context (python/java/cpp/c) to tailor the system prompt.
    Returns the assistant's reply text.
    """
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ChatbotError(
            "The AI study buddy isn't configured yet — set GEMINI_API_KEY in rag-service/.env."
        )

    if language_id and language_id in LANGUAGE_LABELS:
        system_instruction = SYSTEM_INSTRUCTION_TEMPLATE.format(language_label=LANGUAGE_LABELS[language_id])
    else:
        system_instruction = GENERAL_SYSTEM_INSTRUCTION

    trimmed = messages[-MAX_HISTORY_MESSAGES:]
    contents = [
        {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
        for m in trimmed
    ]

    body = {
        "contents": contents,
        "systemInstruction": {"parts": [{"text": system_instruction}]},
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 1024},
    }

    url = GEMINI_API_URL.format(model=GEMINI_MODEL)
    try:
        with httpx.Client(transport=_transport, timeout=30) as client:
            response = client.post(url, params={"key": api_key}, json=body)
    except httpx.HTTPError as e:
        raise ChatbotError(f"Could not reach Gemini: {e}") from e

    if response.status_code != 200:
        detail = response.json().get("error", {}).get("message", response.text) if response.content else response.text
        raise ChatbotError(f"Gemini request failed ({response.status_code}): {detail}")

    data = response.json()
    candidates = data.get("candidates") or []
    if not candidates:
        block_reason = data.get("promptFeedback", {}).get("blockReason")
        raise ChatbotError(f"Gemini returned no answer{f' (blocked: {block_reason})' if block_reason else ''}.")

    parts = candidates[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ChatbotError("Gemini returned an empty answer.")
    return text
