import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

load_dotenv()

import claude_client
import vector_store

app = Flask(__name__)
CORS(app)

LANGUAGES = ["python", "java", "cpp", "c"]


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "llm_configured": bool(os.environ.get("ANTHROPIC_API_KEY")),
    })


@app.route("/ingest/<language_id>", methods=["POST"])
def ingest(language_id):
    if language_id not in LANGUAGES:
        return jsonify({"error": "Unknown language"}), 404
    count = vector_store.build_index(language_id)
    return jsonify({"language": language_id, "chunksIndexed": count})


@app.route("/ingest/all", methods=["POST"])
def ingest_all():
    results = {lang: vector_store.build_index(lang) for lang in LANGUAGES}
    return jsonify(results)


@app.route("/quiz/generate", methods=["POST"])
def quiz_generate():
    body = request.get_json(force=True) or {}
    language_id = body.get("languageId")
    num_questions = int(body.get("numQuestions", 8))
    if language_id not in LANGUAGES:
        return jsonify({"error": "Unknown language"}), 404

    query = f"{language_id} programming fundamentals quiz covering syntax, control flow, functions, data structures, error handling"
    chunks = vector_store.retrieve_diverse(language_id, query, top_k_per_module=2)

    try:
        questions = claude_client.generate_quiz(language_id, chunks, num_questions)
    except Exception as e:
        return jsonify({"error": f"Quiz generation failed: {e}"}), 502

    return jsonify({"questions": questions})


@app.route("/quiz/evaluate", methods=["POST"])
def quiz_evaluate():
    body = request.get_json(force=True) or {}
    required = ("question", "userAnswer", "correctAnswer", "questionType")
    if not all(k in body for k in required):
        return jsonify({"error": f"Missing fields, need: {required}"}), 400

    result = claude_client.evaluate_answer(
        body["question"], body["userAnswer"], body["correctAnswer"], body["questionType"]
    )
    return jsonify(result)


if __name__ == "__main__":
    port = int(os.environ.get("RAG_SERVICE_PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)
