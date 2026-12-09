import { useState } from "react";

const interviewQuestions = {
  "Software Engineer": [
    {
      question: "What is React, and why is it used?",
      keywords: ["library", "component", "ui", "user interface"],
      goodAnswer:
        "React is a JavaScript library for building user interfaces using reusable components.",
    },
    {
      question: "What is the difference between let and const in JavaScript?",
      keywords: ["let", "const", "reassign", "reassignment"],
      goodAnswer:
        "let allows reassignment, while const prevents reassignment of the variable.",
    },
    {
      question: "What is an API?",
      keywords: ["application programming interface", "communication", "request", "response"],
      goodAnswer:
        "An API is an interface that allows different software applications to communicate.",
    },
    {
      question: "What is Git used for?",
      keywords: ["version control", "code", "changes", "repository"],
      goodAnswer:
        "Git is a version control system used to track code changes and collaborate with developers.",
    },
    {
      question: "Tell me about a project you have built.",
      keywords: ["project", "built", "developed", "created"],
      goodAnswer:
        "Explain your project, the technologies you used, your contribution, and the challenges you solved.",
    },
  ],

  "Frontend Developer": [
    {
      question: "What is the difference between HTML, CSS, and JavaScript?",
      keywords: ["structure", "style", "behavior", "logic"],
      goodAnswer:
        "HTML provides structure, CSS provides styling, and JavaScript adds behavior and interactivity.",
    },
    {
      question: "What is responsive web design?",
      keywords: ["screen", "device", "mobile", "layout"],
      goodAnswer:
        "Responsive design makes websites adapt to different screen sizes and devices.",
    },
    {
      question: "What are React components?",
      keywords: ["reusable", "ui", "function", "component"],
      goodAnswer:
        "Components are reusable building blocks of a React user interface.",
    },
    {
      question: "What is the purpose of CSS Flexbox?",
      keywords: ["layout", "align", "row", "column"],
      goodAnswer:
        "Flexbox is a CSS layout system for arranging and aligning elements.",
    },
    {
      question: "What is the difference between props and state in React?",
      keywords: ["props", "state", "parent", "data", "change"],
      goodAnswer:
        "Props are data passed to a component, while state is data managed inside a component.",
    },
  ],

  "Data Analyst": [
    {
      question: "What is SQL used for?",
      keywords: ["database", "query", "data", "retrieve"],
      goodAnswer:
        "SQL is used to query, manage, and analyze data in relational databases.",
    },
    {
      question: "What is the difference between a primary key and a foreign key?",
      keywords: ["unique", "relationship", "table", "reference"],
      goodAnswer:
        "A primary key uniquely identifies a row, while a foreign key references a key in another table.",
    },
    {
      question: "What is data cleaning?",
      keywords: ["errors", "missing", "duplicates", "data"],
      goodAnswer:
        "Data cleaning involves fixing errors, missing values, and duplicate records.",
    },
    {
      question: "What is the purpose of data visualization?",
      keywords: ["chart", "graph", "insight", "patterns"],
      goodAnswer:
        "Data visualization presents data through charts and graphs to make patterns and insights easier to understand.",
    },
    {
      question: "What is the difference between mean and median?",
      keywords: ["average", "middle", "value", "data"],
      goodAnswer:
        "The mean is the arithmetic average, while the median is the middle value when data is ordered.",
    },
  ],
};

function MockInterview({ job = "Software Engineer", onClose }) {
  const questions =
    interviewQuestions[job] || interviewQuestions["Software Engineer"];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);

  const question = questions[currentQuestion];

  function submitAnswer() {
    if (!answer.trim()) {
      alert("Please write an answer first.");
      return;
    }

    const answerText = answer.toLowerCase();

    const matchedKeywords = question.keywords.filter((keyword) =>
      answerText.includes(keyword.toLowerCase())
    );

    const score = Math.min(
      10,
      Math.max(2, Math.round((matchedKeywords.length / question.keywords.length) * 10))
    );

    const feedback =
      score >= 7
        ? "Excellent! Your answer covers important concepts."
        : score >= 4
        ? "Good start! Add more technical details to improve your answer."
        : "Keep practicing. Review the key concepts and try explaining them in your own words.";

    setResults([
      ...results,
      {
        question: question.question,
        answer,
        score,
        feedback,
        goodAnswer: question.goodAnswer,
      },
    ]);

    setSubmitted(true);
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setFinished(true);
      return;
    }

    setCurrentQuestion(currentQuestion + 1);
    setAnswer("");
    setSubmitted(false);
  }

  function restartInterview() {
    setCurrentQuestion(0);
    setAnswer("");
    setResults([]);
    setSubmitted(false);
    setFinished(false);
  }

  const totalScore = results.reduce((sum, result) => sum + result.score, 0);
  const averageScore = results.length
    ? Math.round((totalScore / results.length) * 10)
    : 0;

  if (finished) {
    return (
      <section className="card mock-interview">
        <div className="interview-header">
          <span className="eyebrow">INTERVIEW COMPLETE</span>
          <button className="close-button" onClick={onClose}>
            ✕
          </button>
        </div>

        <h2>🎉 Your Interview Results</h2>

        <div className="interview-score">
          <strong>{averageScore}/100</strong>
          <p>Overall interview score</p>
        </div>

        <p className="interview-summary">
          You answered {results.length} out of {questions.length} questions.
        </p>

        {results.map((result, index) => (
          <div className="interview-result" key={index}>
            <h3>
              {index + 1}. {result.question}
            </h3>

            <p>
              <strong>Your answer:</strong> {result.answer}
            </p>

            <p>
              <strong>Score:</strong> {result.score}/10
            </p>

            <p>{result.feedback}</p>
          </div>
        ))}

        <button className="primary-button" onClick={restartInterview}>
          Practice Again
        </button>
      </section>
    );
  }

  return (
    <section className="card mock-interview">
      <div className="interview-header">
        <div>
          <span className="eyebrow">MOCK INTERVIEW</span>
          <h2>Practice for your first job</h2>
        </div>

        <button className="close-button" onClick={onClose}>
          ✕
        </button>
      </div>

      <p className="interview-role">
        Target role: <strong>{job}</strong>
      </p>

      <div className="interview-progress">
        <div
          className="interview-progress-fill"
          style={{
            width: `${((currentQuestion + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      <p className="question-count">
        Question {currentQuestion + 1} of {questions.length}
      </p>

      <h3 className="interview-question">{question.question}</h3>

      {!submitted ? (
        <>
          <textarea
            className="interview-textarea"
            placeholder="Write your answer here..."
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            rows={6}
          />

          <button className="primary-button" onClick={submitAnswer}>
            Submit Answer →
          </button>
        </>
      ) : (
        <div className="answer-feedback">
          <h3>Feedback</h3>

          <p>
            <strong>Your score:</strong>{" "}
            {results[results.length - 1].score}/10
          </p>

          <p>{results[results.length - 1].feedback}</p>

          <div className="model-answer">
            <strong>Suggested answer:</strong>
            <p>{results[results.length - 1].goodAnswer}</p>
          </div>

          <button className="primary-button" onClick={nextQuestion}>
            {currentQuestion === questions.length - 1
              ? "View Final Results"
              : "Next Question →"}
          </button>
        </div>
      )}
    </section>
  );
}

export default MockInterview;