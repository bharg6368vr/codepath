"""
Wraps calls to AI models (Gemini / Claude) for quiz generation and answer evaluation.

Every quiz has a composition of multiple-choice questions, fill-in-the-blank,
and true/false questions. Uses structured output or JSON validation.
If external AI APIs are unreachable, falls back to a randomized generator
grounded in course chunks so quizzes are always diverse on retakes.
"""
import json
import os
import random
import re

import gemini_client

ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-opus-5")

QUIZ_COMPOSITION = {"mcq": 8, "fill_blank": 1, "true_false": 1}
TOTAL_QUESTIONS = sum(QUIZ_COMPOSITION.values())

QUIZ_SCHEMA = {
    "type": "object",
    "properties": {
        "questions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "question": {"type": "string"},
                    "type": {"type": "string", "enum": ["mcq", "fill_blank", "true_false"]},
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
    try:
        import anthropic
        return anthropic.Anthropic()
    except Exception:
        return None


def generate_quiz(language_id, chunks):
    # 1. Try Gemini first if configured
    try:
        gemini_questions = gemini_client.generate_quiz_gemini(language_id, chunks)
        if gemini_questions:
            valid = _validate_quiz(gemini_questions)
            if len(valid) >= 5:
                # Top up if needed
                if len(valid) < TOTAL_QUESTIONS:
                    fallback = _mock_generate_quiz(language_id, chunks)
                    valid.extend(fallback[: TOTAL_QUESTIONS - len(valid)])
                return valid[:TOTAL_QUESTIONS]
    except Exception as e:
        print(f"[claude_client] Gemini quiz generation skipped: {e}")

    # 2. Try Claude if ANTHROPIC_API_KEY is configured
    client = _client()
    if client is not None:
        try:
            context = "\n\n---\n\n".join(
                f"[Module: {c['moduleTitle']}]\n{c['text']}" for c in chunks
            )
            prompt = (
                f"You are generating a quiz for a course module on {language_id}. "
                f"Using ONLY the reference material below, write exactly {TOTAL_QUESTIONS} quiz questions "
                f"with this exact composition: {QUIZ_COMPOSITION['mcq']} questions of type 'mcq' (4 options each), "
                f"{QUIZ_COMPOSITION['fill_blank']} question of type 'fill_blank' (short exact-text answer), "
                f"and {QUIZ_COMPOSITION['true_false']} question of type 'true_false'. "
                "Every question must be strictly grounded in the reference material — do not invent facts not present below. "
                "Spread questions across different modules rather than clustering on one topic. "
                "For 'mcq' questions, options must contain exactly 4 entries with exactly one correct answer matching correctAnswer verbatim. "
                "For 'fill_blank' questions, options must be an empty array. "
                "For 'true_false' questions, options must be exactly [\"True\", \"False\"] and correctAnswer must be exactly \"True\" or \"False\". "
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
            questions = _validate_quiz(data.get("questions", []))
            if len(questions) >= TOTAL_QUESTIONS:
                return questions[:TOTAL_QUESTIONS]
        except Exception as e:
            print(f"[claude_client] Claude quiz generation skipped: {e}")

    # 3. Always succeed with smart randomized fallback
    return _mock_generate_quiz(language_id, chunks)


def _validate_quiz(questions):
    valid = []
    for q in questions:
        if not all(k in q for k in ("question", "type", "correctAnswer", "explanation")):
            continue
        if q["type"] not in QUIZ_COMPOSITION:
            continue
        if q["type"] == "mcq" and (len(q.get("options") or []) < 2 or q["correctAnswer"] not in q["options"]):
            continue
        if q["type"] == "true_false":
            opts = q.get("options") or []
            if set(opts) != {"True", "False"} or q["correctAnswer"] not in ("True", "False"):
                continue
            q["options"] = ["True", "False"]
        valid.append(q)
    return valid


def evaluate_answer(question, user_answer, correct_answer, question_type):
    # Try Claude if configured
    client = _client()
    if client is not None:
        try:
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
        except Exception:
            pass

    return _mock_evaluate(user_answer, correct_answer)


# ---- Randomized dynamic generator (guarantees diverse questions on retake) ----

def _fact_pool(chunks):
    """Extract diverse conceptual facts from chunks across all modules."""
    pool = []
    for c in chunks:
        mod_title = c.get("moduleTitle", "Fundamentals")
        text = c.get("text", "")
        # Extract bullet points from takeaways
        for line in text.splitlines():
            line = line.strip()
            if line.startswith("-") and len(line) > 10:
                fact = line.lstrip("- *").strip()
                if fact and len(fact) > 15:
                    pool.append((mod_title, fact))
    return pool


def _mock_mcq_questions(language_id, pool, count):
    questions = []
    candidates = pool.copy()
    random.shuffle(candidates)
    all_facts = [f for _, f in pool]

    for module_title, fact in candidates:
        if len(questions) >= count:
            break
        distractor_pool = [f for f in all_facts if f != fact]
        if len(distractor_pool) < 3:
            continue
        distractors = random.sample(distractor_pool, k=3)
        options = distractors + [fact]
        random.shuffle(options)
        
        # Varied question templates
        templates = [
            f"Which of the following is a key architectural concept taught in {module_title}?",
            f"According to the {module_title} module in {language_id.title()}, which statement is accurate?",
            f"Which principle applies directly to {module_title}?",
            f"In {language_id.title()} development, what is the best practice regarding {module_title}?"
        ]
        q_text = random.choice(templates)

        questions.append({
            "question": q_text,
            "type": "mcq",
            "options": options,
            "correctAnswer": fact,
            "explanation": f"In {module_title}: {fact}",
            "sourceModule": module_title,
        })

    return questions[:count]


def _mock_fill_blank_question(language_id, pool):
    candidates = pool.copy()
    random.shuffle(candidates)
    for module_title, fact in candidates:
        words = re.findall(r"\b[a-zA-Z]{4,}\b", fact)
        if words:
            word = random.choice(words)
            blanked = re.sub(rf"\b{re.escape(word)}\b", "______", fact, count=1)
            return {
                "question": f"Fill in the blank from {module_title}: {blanked}",
                "type": "fill_blank",
                "options": [],
                "correctAnswer": word,
                "explanation": fact,
                "sourceModule": module_title,
            }
    return {
        "question": f"Fill in the blank: {language_id.title()} programs are organized into ______.",
        "type": "fill_blank",
        "options": [],
        "correctAnswer": "modules",
        "explanation": "Programs are organized into logical modules.",
        "sourceModule": "General",
    }


def _mock_true_false_question(language_id, pool):
    if not pool:
        return {
            "question": f"True or False: {language_id.title()} enforces strong programming patterns across its course track.",
            "type": "true_false",
            "options": ["True", "False"],
            "correctAnswer": "True",
            "explanation": "True, the curriculum emphasizes strong patterns.",
            "sourceModule": "General",
        }

    random.shuffle(pool)
    true_module, fact = pool[0]
    other_modules = sorted({m for m, _ in pool if m != true_module})

    if other_modules and random.choice([True, False]):
        wrong_module = random.choice(other_modules)
        return {
            "question": f"True or False: In {language_id.title()}, the \"{wrong_module}\" module teaches that: {fact.rstrip('.')}.",
            "type": "true_false",
            "options": ["True", "False"],
            "correctAnswer": "False",
            "explanation": f"This belongs to \"{true_module}\", not \"{wrong_module}\".",
            "sourceModule": wrong_module,
        }

    return {
        "question": f"True or False: In {language_id.title()}, the \"{true_module}\" module teaches that: {fact.rstrip('.')}.",
        "type": "true_false",
        "options": ["True", "False"],
        "correctAnswer": "True",
        "explanation": fact,
        "sourceModule": true_module,
    }


def _mock_generate_quiz(language_id, chunks):
    pool = _fact_pool(chunks)
    random.shuffle(pool)
    questions = _mock_mcq_questions(language_id, pool, QUIZ_COMPOSITION["mcq"])
    questions.append(_mock_fill_blank_question(language_id, pool))
    questions.append(_mock_true_false_question(language_id, pool))
    random.shuffle(questions)
    return questions


def _mock_evaluate(user_answer, correct_answer):
    ua = (user_answer or "").strip().lower()
    ca = (correct_answer or "").strip().lower()
    if ua == ca:
        return {"verdict": "correct", "feedback": "Matches the expected answer."}
    if ua and (ua in ca or ca in ua):
        return {"verdict": "partial", "feedback": "Close, but not an exact match to the expected answer."}
    return {"verdict": "incorrect", "feedback": f"Expected: {correct_answer}"}
