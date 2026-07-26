"""
Wraps calls to the Claude API for quiz generation and answer evaluation.

Uses output_config.format (JSON schema) for guaranteed-valid structured
output instead of trusting the model to format JSON correctly on its own.
If ANTHROPIC_API_KEY is not set, falls back to a deterministic rule-based
generator/evaluator so the app still works end-to-end without a key.
"""
import json
import os
import random
import re

ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-opus-5")

QUIZ_SCHEMA = {
    "type": "object",
    "properties": {
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "question": {"type": "string"},
                    "type": {"type": "string", "enum": ["mcq", "fill_blank", "code_output"]},
                    "options": {"type": "array", "items": {"type": "string"}},
                    "correctAnswer": {"type": "string"},
                    "explanation": {"type": "string"},
                    "sourceModule": {"type": "string"},
                },
                "required": ["question", "type", "options", "correctAnswer", "explanation", "sourceModule"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["questions"],
    "additionalProperties": False,
}

EVAL_SCHEMA = {
    "type": "object",
    "properties": {
        "verdict": {"type": "string", "enum": ["correct", "partial", "incorrect"]},
        "feedback": {"type": "string"},
    },
    "required": ["verdict", "feedback"],
    "additionalProperties": False,
}


def _client():
    if not os.environ.get("ANTHROPIC_API_KEY"):
        return None
    import anthropic
    return anthropic.Anthropic()


def generate_quiz(language_id, chunks, num_questions=8):
    client = _client()
    if client is None:
        return _mock_generate_quiz(language_id, chunks, num_questions)

    context = "\n\n---\n\n".join(
        f"[Module: {c['moduleTitle']}]\n{c['text']}" for c in chunks
    )
    prompt = (
        f"You are generating a quiz for a course module on {language_id}. "
        f"Using ONLY the reference material below, write exactly {num_questions} quiz questions. "
        "Mix question types: some 'mcq' (4 options), some 'fill_blank' (short exact-text answer), "
        "and some 'code_output' (predict the output of a short code snippet you include in the question text). "
        "Every question must be strictly grounded in the reference material — do not invent facts not present below. "
        "Spread questions across different modules rather than clustering on one topic. "
        "For mcq questions, options must contain exactly one correct answer matching correctAnswer verbatim. "
        "For fill_blank/code_output questions, options must be an empty array. "
        "sourceModule must name the module the question was drawn from.\n\n"
        f"Reference material:\n{context}"
    )

    response = client.messages.create(
        model=ANTHROPIC_MODEL,
        max_tokens=4096,
        output_config={"format": {"type": "json_schema", "schema": QUIZ_SCHEMA}},
        messages=[{"role": "user", "content": prompt}],
    )
    text = next(b.text for b in response.content if b.type == "text")
    data = json.loads(text)
    return _validate_quiz(data.get("questions", []), num_questions)


def _validate_quiz(questions, num_questions):
    valid = []
    for q in questions:
        if not all(k in q for k in ("question", "type", "correctAnswer", "explanation")):
            continue
        if q["type"] == "mcq" and (not q.get("options") or q["correctAnswer"] not in q["options"]):
            continue
        valid.append(q)
    if not valid:
        raise ValueError("Model returned no valid questions after validation")
    return valid[:num_questions]


def evaluate_answer(question, user_answer, correct_answer, question_type):
    client = _client()
    if client is None:
        return _mock_evaluate(user_answer, correct_answer)

    prompt = (
        f"Question ({question_type}): {question}\n"
        f"Expected answer: {correct_answer}\n"
        f"Student's answer: {user_answer}\n\n"
        "Judge whether the student's answer is correct, partially correct, or incorrect. "
        "Give brief (1-2 sentence) feedback explaining why."
    )
    response = client.messages.create(
        model=ANTHROPIC_MODEL,
        max_tokens=512,
        output_config={"format": {"type": "json_schema", "schema": EVAL_SCHEMA}},
        messages=[{"role": "user", "content": prompt}],
    )
    text = next(b.text for b in response.content if b.type == "text")
    return json.loads(text)


# ---- Mock fallback (no ANTHROPIC_API_KEY configured) ----

def _mock_generate_quiz(language_id, chunks, num_questions):
    by_module = {}
    for c in chunks:
        by_module.setdefault(c["moduleTitle"], []).append(c)

    questions = []
    modules = list(by_module.keys())
    random.shuffle(modules)
    for module_title in modules:
        if len(questions) >= num_questions:
            break
        module_chunks = by_module[module_title]
        takeaway_chunk = next((c for c in module_chunks if "Key takeaways" in c["text"]), None)
        if takeaway_chunk:
            lines = [l.strip("- ").strip() for l in takeaway_chunk["text"].splitlines() if l.strip().startswith("-")]
            if lines:
                fact = random.choice(lines)
                words = [w for w in re.findall(r"[A-Za-z][A-Za-z0-9_]{3,}", fact)]
                if words:
                    blank_word = random.choice(words)
                    blanked = re.sub(rf"\b{re.escape(blank_word)}\b", "____", fact, count=1)
                    questions.append({
                        "question": f"Fill in the blank: {blanked}",
                        "type": "fill_blank",
                        "options": [],
                        "correctAnswer": blank_word,
                        "explanation": fact,
                        "sourceModule": module_title,
                    })
                    continue
        questions.append({
            "question": f"True or false: this module covers '{module_title}' concepts in {language_id}.",
            "type": "mcq",
            "options": ["True", "False"],
            "correctAnswer": "True",
            "explanation": f"This question was auto-generated from the {module_title} module (no ANTHROPIC_API_KEY configured — set one for real LLM-generated quizzes).",
            "sourceModule": module_title,
        })

    while len(questions) < num_questions and modules:
        questions.append(random.choice(questions))
    return questions[:num_questions]


def _mock_evaluate(user_answer, correct_answer):
    ua = (user_answer or "").strip().lower()
    ca = (correct_answer or "").strip().lower()
    if ua == ca:
        return {"verdict": "correct", "feedback": "Matches the expected answer."}
    if ua and (ua in ca or ca in ua):
        return {"verdict": "partial", "feedback": "Close, but not an exact match to the expected answer."}
    return {"verdict": "incorrect", "feedback": f"Expected: {correct_answer}"}
