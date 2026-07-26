const axios = require('axios');

const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:5001';

async function generateQuiz(languageId, numQuestions = 8) {
  const { data } = await axios.post(
    `${RAG_SERVICE_URL}/quiz/generate`,
    { languageId, numQuestions },
    { timeout: 60000 }
  );
  return data.questions;
}

async function evaluateAnswer({ question, userAnswer, correctAnswer, questionType }) {
  const { data } = await axios.post(
    `${RAG_SERVICE_URL}/quiz/evaluate`,
    { question, userAnswer, correctAnswer, questionType },
    { timeout: 30000 }
  );
  return data;
}

module.exports = { generateQuiz, evaluateAnswer };
