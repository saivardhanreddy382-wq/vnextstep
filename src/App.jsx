import { useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth/mammoth.browser";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  Eye,
  EyeOff,
  LayoutDashboard,
  Menu,
  Rocket,
  Search,
  Settings,
  Target,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";
import "./App.css";

const STORAGE_KEY = "vnextstep-learning-state";
const USERS_KEY = "vnextstep_users";
const SESSION_KEY = "vnextstep_session";
const OTP_KEY = "vnextstep_pending_otp";

function readJSON(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function userDataKey(email) {
  return `vnextstep_user_data_${encodeURIComponent(email.toLowerCase())}`;
}

function getInitials(name) {
  const words = (name || "Student").trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function readUsers() {
  return readJSON(USERS_KEY, {});
}

function readSession() {
  try {
    const saved = window.localStorage.getItem(SESSION_KEY) || window.sessionStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function createOtp(email, type, user, remember) {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const verification = { email, type, otp, expiresAt: Date.now() + 60000, attempts: 0, user, remember };
  try {
    window.sessionStorage.setItem(OTP_KEY, JSON.stringify({ email, type, otp, expiresAt: verification.expiresAt, attempts: 0 }));
  } catch {
    // OTP verification remains available from React state if sessionStorage is unavailable.
  }
  console.info(`[vNEXTSTEP demo] OTP for ${email}: ${otp}`);
  return verification;
}

function readUserData(email) {
  return readJSON(userDataKey(email), readLearningState());
}

function readLearningState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

const jobs = {
  "Software Engineer": [
    "JavaScript",
    "React",
    "Python",
    "SQL",
    "Git",
    "Docker",
  ],
  "Frontend Developer": [
    "JavaScript",
    "React",
    "HTML",
    "CSS",
    "Git",
  ],
  "Data Analyst": [
    "Python",
    "SQL",
    "Excel",
    "Power BI",
    "Statistics",
  ],
};

const roadmapData = {
  JavaScript: {
    course: "JavaScript for Beginners",
    project: "Build an interactive portfolio",
    duration: "1 week",
  },
  React: {
    course: "React Fundamentals",
    project: "Build a task manager",
    duration: "1 week",
  },
  Python: {
    course: "Python Programming",
    project: "Build a student management system",
    duration: "1 week",
  },
  SQL: {
    course: "SQL for Beginners",
    project: "Build a student database",
    duration: "1 week",
  },
  Git: {
    course: "Git and GitHub Essentials",
    project: "Collaborate on an open-source repository",
    duration: "3 days",
  },
  Docker: {
    course: "Docker Fundamentals",
    project: "Containerize your React app",
    duration: "1 week",
  },
  HTML: {
    course: "Modern HTML Foundations",
    project: "Create an accessible landing page",
    duration: "3 days",
  },
  CSS: {
    course: "Responsive CSS Mastery",
    project: "Design a responsive portfolio",
    duration: "1 week",
  },
  Excel: {
    course: "Excel for Data Analysis",
    project: "Build a sales dashboard",
    duration: "1 week",
  },
  "Power BI": {
    course: "Power BI Data Visualization",
    project: "Publish an interactive business report",
    duration: "2 weeks",
  },
  Statistics: {
    course: "Statistics for Data Science",
    project: "Analyze a real-world dataset",
    duration: "2 weeks",
  },
};

const learningData = {
  JavaScript: { description: "Learn the language behind interactive web experiences.", learn: "Variables, functions, arrays, DOM events, and modern ES6 patterns.", resource: "https://www.w3schools.com/js/", duration: "1 week" },
  Python: { description: "Build a strong foundation in readable, versatile Python.", learn: "Syntax, data structures, functions, files, and object-oriented basics.", resource: "https://www.w3schools.com/python/", duration: "1 week" },
  SQL: { description: "Turn data into answers with confident database queries.", learn: "SELECT queries, filtering, joins, grouping, and database design basics.", resource: "https://www.w3schools.com/sql/", duration: "1 week" },
  React: { description: "Create fast, reusable interfaces with React components.", learn: "Components, props, state, events, effects, and UI composition.", resource: "https://www.w3schools.com/react/", duration: "1 week" },
  Docker: { description: "Package applications so they run consistently anywhere.", learn: "Images, containers, Dockerfiles, volumes, and local development workflows.", resource: "https://www.docker.com/101-tutorial/", duration: "1 week" },
  Git: { description: "Work confidently with version control and collaboration.", learn: "Commits, branches, merging, pull requests, and team workflows.", resource: "https://www.w3schools.com/git/", duration: "3 days" },
  HTML: { description: "Structure accessible, meaningful web pages.", learn: "Semantic elements, forms, links, media, and accessibility foundations.", resource: "https://www.w3schools.com/html/", duration: "3 days" },
  CSS: { description: "Turn layouts into polished, responsive experiences.", learn: "Selectors, box model, Flexbox, Grid, responsive design, and transitions.", resource: "https://www.w3schools.com/css/", duration: "1 week" },
  Excel: { description: "Organize, analyze, and communicate data in spreadsheets.", learn: "Formulas, lookup functions, pivot tables, charts, and data cleanup.", resource: "https://support.microsoft.com/excel", duration: "1 week" },
  "Power BI": { description: "Build clear dashboards that help teams make decisions.", learn: "Data import, modeling, visualizations, filters, and report sharing.", resource: "https://learn.microsoft.com/power-bi/", duration: "2 weeks" },
  Statistics: { description: "Use statistical thinking to make better decisions.", learn: "Distributions, sampling, averages, variance, testing, and interpretation.", resource: "https://www.khanacademy.org/math/statistics-probability", duration: "2 weeks" },
};

const courseRecommendations = {
  JavaScript: { title: "JavaScript Tutorial", platform: "W3Schools", level: "Beginner", duration: "1-2 weeks", url: "https://www.w3schools.com/js/" },
  Python: { title: "Python for Everybody", platform: "freeCodeCamp", level: "Beginner", duration: "2-4 weeks", url: "https://www.freecodecamp.org/learn/" },
  SQL: { title: "SQL Tutorial", platform: "W3Schools", level: "Beginner", duration: "1-2 weeks", url: "https://www.w3schools.com/sql/" },
  React: { title: "React Tutorial", platform: "W3Schools", level: "Intermediate", duration: "2 weeks", url: "https://www.w3schools.com/react/" },
  Git: { title: "Introduction to GitHub", platform: "GitHub Skills", level: "Beginner", duration: "1 week", url: "https://skills.github.com/" },
  Docker: { title: "Docker 101", platform: "Docker", level: "Beginner", duration: "1 week", url: "https://www.docker.com/101-tutorial/" },
  AWS: { title: "AWS Skill Builder", platform: "AWS", level: "Beginner", duration: "2 weeks", url: "https://aws.amazon.com/training/digital/" },
};

const internshipResources = [
  { name: "Internshala", type: "Internships", area: "Student roles", description: "Search beginner-friendly internships and training opportunities.", url: "https://internshala.com/" },
  { name: "LinkedIn Jobs", type: "Jobs", area: "All careers", description: "Explore internships and entry-level jobs from employers.", url: "https://www.linkedin.com/jobs/" },
  { name: "Indeed", type: "Jobs", area: "All careers", description: "Search local and remote internship opportunities.", url: "https://www.indeed.com/" },
  { name: "Wellfound", type: "Startups", area: "Technology", description: "Find roles with startup teams and growing companies.", url: "https://wellfound.com/jobs" },
  { name: "GitHub Education", type: "Learning", area: "Developer careers", description: "Access developer education and student resources.", url: "https://education.github.com/" },
  { name: "Microsoft Student Hub", type: "Student resources", area: "Technology", description: "Explore Microsoft learning and student opportunities.", url: "https://learn.microsoft.com/en-us/training/student-hub/" },
];

const skillDictionary = [
  "HTML", "CSS", "JavaScript", "React", "Python", "Java", "SQL", "Git", "GitHub",
  "Node.js", "Express", "MongoDB", "REST APIs", "Data Structures", "Algorithms",
  "Docker", "AWS", "Linux", "Excel", "Power BI", "Statistics", "Figma", "Networking",
  "Cybersecurity",
];

const skillAliases = {
  javascript: "JavaScript", js: "JavaScript", python: "Python", sql: "SQL", react: "React",
  html: "HTML", css: "CSS", git: "Git", github: "Git", node: "Node.js", "node.js": "Node.js",
  express: "Express", mongodb: "MongoDB", "rest api": "REST APIs", "rest apis": "REST APIs",
  docker: "Docker", aws: "AWS", linux: "Linux", excel: "Excel", "power bi": "Power BI",
  statistics: "Statistics", figma: "Figma", networking: "Networking", cybersecurity: "Cybersecurity",
  "data structures": "Data Structures", algorithms: "Algorithms", java: "Java", postgresql: "SQL", "restful api": "REST APIs", reactjs: "React",
};

function detectSkills(text) {
  const normalized = text.toLowerCase();
  return skillDictionary.filter((skill) => {
    const alias = Object.keys(skillAliases).find((key) => skillAliases[key] === skill && normalized.includes(key));
    return normalized.includes(skill.toLowerCase()) || Boolean(alias);
  });
}

function getSkillPriority(skill, text) {
  const mentions = text.toLowerCase().split(skill.toLowerCase()).length - 1;
  return mentions >= 3 ? "High" : mentions === 2 ? "Medium" : "Low";
}

const examQuestions = {
  JavaScript: [
    { question: "What is a variable used for?", options: ["Storing a value", "Styling a page", "Starting a server", "Creating a database"], answer: 0 },
    { question: "What is the key difference between let and const?", options: ["const cannot be reassigned", "let is only for strings", "const is a function", "let cannot change"], answer: 0 },
    { question: "What is a function?", options: ["A reusable block of code", "A CSS selector", "A database row", "A browser tab"], answer: 0 },
    { question: "What is an array?", options: ["An ordered collection of values", "A single Boolean", "A page layout", "A network request"], answer: 0 },
    { question: "What does map() commonly do?", options: ["Creates a new array from transformed items", "Deletes a variable", "Opens a browser", "Sorts CSS rules"], answer: 0 },
  ],
  Python: [
    { question: "Which symbol starts a Python comment?", options: ["#", "//", "<!--", "**"], answer: 0 },
    { question: "Which collection stores key-value pairs?", options: ["Dictionary", "Tuple", "String", "Set only"], answer: 0 },
    { question: "What does a Python function begin with?", options: ["def", "func", "function", "method"], answer: 0 },
    { question: "What is a list?", options: ["An ordered, changeable collection", "A fixed database", "A comment", "A class method only"], answer: 0 },
    { question: "What does len() return?", options: ["The number of items", "The last item", "A random value", "A file path"], answer: 0 },
  ],
  SQL: [
    { question: "Which keyword reads rows from a database?", options: ["SELECT", "PUSH", "READ", "FETCHALL"], answer: 0 },
    { question: "What does a WHERE clause do?", options: ["Filters rows", "Creates a table", "Deletes a database", "Renames a server"], answer: 0 },
    { question: "What does JOIN combine?", options: ["Related rows from tables", "Two passwords", "CSS files", "Database servers"], answer: 0 },
    { question: "Why use a primary key?", options: ["To uniquely identify rows", "To format text", "To sort columns only", "To encrypt a query"], answer: 0 },
    { question: "What does COUNT() return?", options: ["The number of rows or values", "The largest value", "A new table", "A date"], answer: 0 },
  ],
  React: [
    { question: "What is a React component?", options: ["A reusable UI building block", "A database table", "A CSS file", "A browser plugin"], answer: 0 },
    { question: "What are props used for?", options: ["Passing data into components", "Styling only", "Starting Vite", "Saving files"], answer: 0 },
    { question: "Which hook stores local component state?", options: ["useState", "useStore", "useValue", "useLocal"], answer: 0 },
    { question: "Why are keys used when rendering lists?", options: ["To identify items efficiently", "To encrypt data", "To create routes", "To add CSS"], answer: 0 },
    { question: "What does JSX describe?", options: ["UI structure inside JavaScript", "A database query", "A package manager", "A CSS animation"], answer: 0 },
  ],
  Docker: [
    { question: "What is a Docker image?", options: ["A packaged application template", "A screenshot", "A database row", "A network cable"], answer: 0 },
    { question: "What runs from a Docker image?", options: ["A container", "A branch", "A component", "A spreadsheet"], answer: 0 },
    { question: "What file defines image build steps?", options: ["Dockerfile", "Container.json", "Image.txt", "Build.js"], answer: 0 },
    { question: "Why use containers?", options: ["For consistent isolated environments", "To replace source code", "To design logos", "To write SQL"], answer: 0 },
    { question: "Which command builds an image?", options: ["docker build", "docker make", "docker package", "docker image-new"], answer: 0 },
  ],
  Git: [
    { question: "What does a Git commit represent?", options: ["A saved change set", "A server restart", "A CSS rule", "A database backup only"], answer: 0 },
    { question: "What is a branch for?", options: ["Working on a separate line of changes", "Installing packages", "Running a browser", "Compressing images"], answer: 0 },
    { question: "What does git clone do?", options: ["Copies a remote repository locally", "Deletes a branch", "Creates a password", "Starts a server"], answer: 0 },
    { question: "What does a pull request support?", options: ["Reviewing and merging changes", "Formatting a spreadsheet", "Launching Docker", "Writing HTML"], answer: 0 },
    { question: "What does git status show?", options: ["Working tree changes", "Internet speed", "User permissions only", "CSS errors"], answer: 0 },
  ],
};

const genericExamQuestions = (skill) => Array.from({ length: 5 }, (_, index) => ({
  question: index === 0 ? `What is ${skill} primarily used for?` : `Which practice is helpful when learning ${skill}?`,
  options: [`Using core ${skill} concepts to solve problems`, "Ignoring documentation", "Changing unrelated code", "Avoiding practice"],
  answer: 0,
}));

const interviewQuestions = {
  "Software Engineer": [
    { question: "How would you design a scalable API for a task management app?", keyPoints: ["resource", "REST", "authentication", "database", "caching"] },
    { question: "Tell us about a time you debugged a difficult production issue.", keyPoints: ["reproduce", "logs", "root cause", "fix", "test"] },
    { question: "What is the difference between a process and a thread?", keyPoints: ["memory", "process", "thread", "shared", "concurrent"] },
    { question: "How would you make a database query faster?", keyPoints: ["index", "query plan", "select", "join", "database"] },
    { question: "Describe a project you built and one trade-off you made.", keyPoints: ["project", "decision", "trade-off", "result", "learned"] },
  ],
  "Frontend Developer": [
    { question: "How would you improve the performance of a React application?", keyPoints: ["render", "memo", "lazy", "bundle", "profiler"] },
    { question: "Explain how you would make a page accessible to keyboard users.", keyPoints: ["keyboard", "focus", "semantic", "ARIA", "contrast"] },
    { question: "What is the difference between Flexbox and CSS Grid?", keyPoints: ["one-dimensional", "two-dimensional", "row", "column", "layout"] },
    { question: "How would you manage loading and error states in a UI?", keyPoints: ["loading", "error", "state", "feedback", "retry"] },
    { question: "Describe a frontend project and how you tested it.", keyPoints: ["project", "component", "test", "user", "result"] },
  ],
  "Data Analyst": [
    { question: "How would you handle missing values in a dataset?", keyPoints: ["missing", "remove", "median", "impute", "context"] },
    { question: "Explain the difference between correlation and causation.", keyPoints: ["correlation", "causation", "relationship", "variable", "experiment"] },
    { question: "Which metrics would you use to measure a product launch?", keyPoints: ["metric", "conversion", "retention", "funnel", "baseline"] },
    { question: "How would you validate a dashboard before sharing it?", keyPoints: ["validate", "source", "filter", "accuracy", "stakeholder"] },
    { question: "Describe an analysis project and the insight it produced.", keyPoints: ["project", "dataset", "analysis", "insight", "recommendation"] },
  ],
};

function scoreInterviewAnswer(answer, question) {
  const normalizedAnswer = answer.toLowerCase();
  const matchedPoints = question.keyPoints.filter((point) =>
    normalizedAnswer.includes(point.toLowerCase())
  );
  const score = Math.min(10, Math.max(1, Math.round((matchedPoints.length / question.keyPoints.length) * 10)));

  return {
    score,
    matchedPoints,
    feedback: score >= 8
      ? "Strong response. You covered the core ideas clearly."
      : score >= 5
        ? "Good direction. Add more specific reasoning or an example to strengthen it."
        : "A useful starting point. Try structuring your response around the key ideas below.",
  };
}

function InterviewScreen({ job, onClose }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");
  const [results, setResults] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);
  const questions = interviewQuestions[job];
  const question = questions[currentQuestion];
  const currentResult = results[currentQuestion];
  const interviewProgress = finished ? 100 : ((currentQuestion + (submitted ? 1 : 0)) / questions.length) * 100;
  const overallScore = Math.round(results.reduce((total, result) => total + result.score, 0) / questions.length * 10);

  function submitAnswer() {
    if (!answer.trim()) return;
    const result = scoreInterviewAnswer(answer, question);
    setResults((previous) => [...previous.slice(0, currentQuestion), { ...result, answer }]);
    setSubmitted(true);
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setFinished(true);
      return;
    }
    setCurrentQuestion((previous) => previous + 1);
    setAnswer("");
    setSubmitted(false);
  }

  function practiceAgain() {
    setCurrentQuestion(0);
    setAnswer("");
    setResults([]);
    setSubmitted(false);
    setFinished(false);
  }

  return (
    <main className="interview-main">
      <div className="interview-topline"><button className="back-button" onClick={onClose}>← Back to dashboard</button><span className="interview-brand">vNEXTSTEP / MOCK INTERVIEW</span></div>
      {!finished ? (
        <section className="interview-workspace">
          <div className="interview-header"><div><p className="eyebrow">PRACTICE SESSION</p><h1>{job} interview</h1><p>Think out loud, be specific, and use examples from your projects.</p></div><div className="interview-count"><strong>{currentQuestion + 1}</strong><span>/ {questions.length}</span><small>questions</small></div></div>
          <div className="interview-progress-label"><span>Interview progress</span><strong>{Math.round(interviewProgress)}%</strong></div>
          <div className="interview-progress"><div style={{ width: `${interviewProgress}%` }} /></div>
          <div className="question-card card"><p className="question-number">QUESTION {currentQuestion + 1} OF {questions.length}</p><h2>{question.question}</h2><p className="question-hint">Your answer is evaluated against the key ideas for this question.</p><textarea value={answer} disabled={submitted} onChange={(event) => setAnswer(event.target.value)} placeholder="Type your answer here..." />
            {!submitted ? <button className="primary-button" disabled={!answer.trim()} onClick={submitAnswer}>Submit answer <span>→</span></button> : <div className="answer-feedback"><div className="feedback-score"><strong>{currentResult.score}</strong><span>/ 10</span></div><div><p className="feedback-label">FEEDBACK</p><h3>{currentResult.feedback}</h3><p>Key points covered: {currentResult.matchedPoints.length ? currentResult.matchedPoints.join(", ") : "None yet"}</p></div></div>}
            {submitted && <div className="suggested-answer"><strong>Suggested answer points</strong><p>{question.keyPoints.map((point) => point.charAt(0).toUpperCase() + point.slice(1)).join(" • ")}</p><button className="dark-button" onClick={nextQuestion}>{currentQuestion === questions.length - 1 ? "See final results" : "Next question"} <span>→</span></button></div>}
          </div>
        </section>
      ) : (
        <section className="results-workspace">
          <div className="results-hero"><p className="eyebrow">SESSION COMPLETE</p><h1>Nice work, {job} candidate.</h1><p>You answered all {questions.length} questions. Here is your practice breakdown.</p><div className="final-score"><strong>{overallScore}</strong><span>/ 100<br />overall score</span></div></div>
          <div className="results-card card"><div className="results-summary"><div><strong>{results.length}</strong><span>questions answered</span></div><div><strong>{Math.round(results.reduce((total, result) => total + result.score, 0) / results.length * 10)}%</strong><span>response quality</span></div></div><h2>Question feedback</h2>{results.map((result, index) => <div className="result-row" key={`${result.answer}-${index}`}><div className="result-index">0{index + 1}</div><div><h3>{questions[index].question}</h3><p>{result.feedback}</p></div><strong>{result.score}/10</strong></div>)}<div className="results-actions"><button className="primary-button" onClick={practiceAgain}>Practice again <span>↻</span></button><button className="outline-button" onClick={onClose}>Close interview</button></div></div>
        </section>
      )}
    </main>
  );
}

function SkillExam({ skill, onBack, onPassed, onResult }) {
  const questions = examQuestions[skill] || genericExamQuestions(skill);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const question = questions[questionIndex];
  const score = answers.filter((answer, index) => answer === questions[index].answer).length;
  const passed = score >= 3;

  function chooseAnswer(answer) {
    setAnswers((previous) => {
      const nextAnswers = [...previous];
      nextAnswers[questionIndex] = answer;
      return nextAnswers;
    });
    setSelectedAnswer(answer);
  }

  function nextQuestion() {
    if (selectedAnswer === null) return;
    setQuestionIndex((previous) => previous + 1);
    setSelectedAnswer(answers[questionIndex + 1] ?? null);
  }

  function previousQuestion() {
    if (questionIndex > 0) {
      setQuestionIndex((previous) => previous - 1);
      setSelectedAnswer(answers[questionIndex - 1] ?? null);
    }
  }

  function submitExam() {
    if (answers.length !== questions.length || answers.some((answer) => answer === undefined)) return;
    onResult(skill, { score: Math.round((score / questions.length) * 100), passed: score >= 3 });
    setFinished(true);
  }

  if (finished) {
    return <section className="exam-screen card">
      <button className="back-button" onClick={onBack}>← Back to {skill} learning</button>
      <div className={`exam-result ${passed ? "passed" : "failed"}`}><span className="exam-result-icon">{passed ? "✓" : "↻"}</span><p className="eyebrow">SKILL EXAM COMPLETE</p><h1>{passed ? "Congratulations! You passed." : "Keep Learning and Try Again."}</h1><p>You scored <strong>{score} / {questions.length}</strong> ({score * 20}%). {passed ? "This skill is ready to be added to your roadmap progress." : "Review the learning resources and retake the exam when you are ready."}</p>{passed ? <button className="primary-button" onClick={() => onPassed(skill)}>Mark as completed <span>✓</span></button> : <button className="dark-button" onClick={() => { setQuestionIndex(0); setSelectedAnswer(null); setAnswers([]); setFinished(false); }}>Retake exam <span>↻</span></button>}</div>
    </section>;
  }

  return <section className="exam-screen card">
    <button className="back-button" onClick={onBack}>← Back to {skill} learning</button>
    <div className="exam-header"><div><p className="eyebrow">SKILL CHECK</p><h1>{skill} exam</h1></div><span>Question {questionIndex + 1} of {questions.length}</span></div>
    <div className="exam-progress"><div style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
    <div className="exam-question"><p className="question-number">QUESTION {questionIndex + 1}</p><h2>{question.question}</h2><div className="answer-options">{question.options.map((option, index) => <button className={answers[questionIndex] === index ? "selected" : ""} key={option} onClick={() => chooseAnswer(index)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div></div>
    <div className="exam-actions"><button className="outline-button" disabled={questionIndex === 0} onClick={previousQuestion}>Previous</button>{questionIndex < questions.length - 1 ? <button className="primary-button" disabled={selectedAnswer === null} onClick={nextQuestion}>Next question <span>→</span></button> : <button className="primary-button" disabled={answers.length !== questions.length || answers.some((answer) => answer === undefined)} onClick={submitExam}>Submit exam <span>✓</span></button>}</div>
  </section>;
}

function SkillLearningScreen({ skill, status, progress, passed, onStartCourse, onExamPassed, onExamResult, onComplete, onClose }) {
  const [examOpen, setExamOpen] = useState(false);
  const [selectedProgress, setSelectedProgress] = useState(progress);
  const details = learningData[skill] || { description: `Build practical ${skill} skills with guided practice.`, learn: `Learn the core concepts and apply ${skill} in a small project.`, resource: "https://developer.mozilla.org/", duration: "1 week" };
  const recommendedCourse = courseRecommendations[skill];
  const resources = [
    { title: `${skill} tutorial`, description: `Beginner-friendly lessons and examples for ${skill}.`, url: details.resource, type: "Course" },
    { title: `${skill} practice lab`, description: "Apply the fundamentals with guided exercises and projects.", url: roadmapData[skill]?.project ? "https://www.freecodecamp.org/learn/" : details.resource, type: "Practice" },
    ...(recommendedCourse ? [{ title: recommendedCourse.title, description: `${recommendedCourse.level} course on ${recommendedCourse.platform}. Estimated ${recommendedCourse.duration}.`, url: recommendedCourse.url, type: recommendedCourse.platform }] : []),
  ];

  if (examOpen) return <main className="learning-main"><SkillExam skill={skill} onBack={() => setExamOpen(false)} onResult={onExamResult} onPassed={(completedSkill) => { onExamPassed(completedSkill); setExamOpen(false); }} /></main>;

  return <main className="learning-main">
    <div className="learning-topline"><button className="back-button" onClick={onClose}>← Back to dashboard</button><span className="interview-brand">vNEXTSTEP / SKILL LAB</span></div>
    <section className="learning-hero"><div><p className="eyebrow">PERSONALIZED LEARNING PATH</p><h1>Master {skill}.</h1><p>{details.description}</p></div><span className={`status-badge ${status}`}>{status === "completed" ? "✓ Completed" : status === "exam-available" ? "Exam Available" : status === "in-progress" ? "In Progress" : "Not Started"}</span></section>
    <div className="learning-grid"><section className="learning-content card"><p className="eyebrow">YOUR LEARNING PLAN</p><h2>What you will learn</h2><p className="learning-intro">{details.learn}</p><div className="learning-progress-row"><span>Progress</span><strong>{progress}%</strong></div><div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div><div className="progress-options">{[0, 25, 50, 75, 100].map((value) => <button className={selectedProgress === value ? "selected" : ""} key={value} onClick={() => setSelectedProgress(value)}>{value}%</button>)}</div><button className="save-progress-button" onClick={() => onStartCourse(skill, selectedProgress, selectedProgress === 100 ? "exam-available" : "in-progress")}>Save progress</button><div className="resource-list"><h3>Beginner-friendly resources</h3>{resources.map((resource) => <article className="resource-card" key={resource.title}><div><span className="resource-type">{resource.type}</span><h4>{resource.title}</h4><p>{resource.description}</p></div><a href={resource.url} target="_blank" rel="noreferrer">Open resource ↗</a></article>)}</div></section><aside className="course-card card"><span className="course-icon">✦</span><p className="eyebrow">RECOMMENDED COURSE</p><h2>{roadmapData[skill]?.course || `Learn ${skill}`}</h2><p>Build confidence through focused lessons and one practical project.</p><div className="course-meta"><span>◷ {details.duration}</span><span>Beginner</span></div>{status === "not-started" && <button className="primary-button" onClick={() => onStartCourse(skill, 25, "in-progress")}>Start course <span>→</span></button>}{(status === "in-progress" || status === "exam-available") && <button className="primary-button" onClick={() => onStartCourse(skill, Math.max(progress, 50), progress >= 100 ? "exam-available" : "in-progress")}>Continue course <span>→</span></button>}{status !== "completed" && <button className="dark-button exam-button" disabled={progress < 100} onClick={() => setExamOpen(true)}>{passed ? "Retake skill exam" : "Take skill exam"} <span>{passed ? "↻" : "✦"}</span></button>}{status === "completed" && <div className="completed-callout">✓ Skill completed and added to your readiness score.</div>}{passed && status !== "completed" && <button className="complete-skill-button" onClick={() => onComplete(skill)}>Mark as completed <span>✓</span></button>}</aside></div>
  </main>;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profile", label: "Student Profile", icon: UserRound },
  { id: "projects", label: "Projects", icon: Rocket },
  { id: "internships", label: "Internships", icon: BriefcaseBusiness },
  { id: "courses", label: "Courses", icon: GraduationCap },
  { id: "analyzer", label: "Skill Analyzer", icon: BarChart3 },
  { id: "resume-analyzer", label: "Resume Analyzer", icon: FileText },
  { id: "roadmap", label: "Learning Roadmap", icon: BookOpen },
  { id: "interview", label: "Mock Interview", icon: BriefcaseBusiness },
];

function Sidebar({ view, setView, open, onClose, userName, onLogout }) {
  return <aside className={`sidebar ${open ? "open" : ""}`}>
    <div className="sidebar-brand"><span><Rocket size={16} /></span><strong>vNEXTSTEP</strong><button className="mobile-close" onClick={onClose}><X size={18} /></button></div>
    <p className="sidebar-label">WORKSPACE</p>
    <nav>{navItems.map(({ id, label, icon: Icon }) => <button className={view === id ? "active" : ""} key={id} onClick={() => { setView(id); onClose(); }}><Icon size={17} /><span>{label}</span>{id === "analyzer" && <span className="nav-dot" />}</button>)}</nav>
    <div className="sidebar-footer"><p className="sidebar-label">ACCOUNT</p><button className={view === "settings" ? "active" : ""} onClick={() => { setView("settings"); onClose(); }}><Settings size={17} /><span>Settings</span></button><button className="logout-button" onClick={onLogout}><LogOutIcon /><span>Log out</span></button><div className="sidebar-user"><span>{getInitials(userName)}</span><div><strong>{userName || "Student"}</strong><small>Student account</small></div></div></div>
  </aside>;
}

function LogOutIcon() { return <span className="logout-icon">↪</span>; }

function Topbar({ view, onMenu, userName, userEmail, onProfile }) {
  const titles = { dashboard: ["Dashboard", "Your career journey at a glance"], profile: ["Student Profile", "Keep your career profile up to date"], projects: ["My Projects", "Manage your portfolio evidence"], internships: ["My Internships", "Track experience and opportunities"], courses: ["My Courses", "Manage learning and certifications"], analyzer: ["Skill Analyzer", "Compare your skills with real job requirements"], "resume-analyzer": ["Resume Analyzer", "Turn your experience into a focused skill gap"], roadmap: ["Learning Roadmap", "Your step-by-step plan to become job-ready"], interview: ["Mock Interview", "Practice for your next opportunity"], settings: ["Settings", "Manage your workspace preferences"] };
  const [title, subtitle] = titles[view] || titles.dashboard;
  return <header className="app-topbar"><button className="mobile-menu" onClick={onMenu}><Menu size={20} /></button><div className="topbar-heading"><h1>{title}</h1><p>{subtitle}</p></div><div className="topbar-actions"><label className="search-box"><Search size={16} /><input placeholder="Search workspace" /></label><button className="icon-button" aria-label="Notifications"><Bell size={18} /><i /></button><button className="topbar-avatar" onClick={onProfile} aria-label="Open student profile"><span>{getInitials(userName)}</span><div><strong>{userName || "Student"}</strong><small>{userEmail || "Not added"}</small></div></button></div></header>;
}

function StatCard({ icon: Icon, title, value, subtitle, tone }) {
  return <article className={`stat-card ${tone}`}><div className="stat-icon"><Icon size={19} /></div><div><p>{title}</p><strong>{value}</strong><small>{subtitle}</small></div></article>;
}

function DashboardHome({ name, job, score, matchedCount, requiredCount, roadmapProgress, missingSkills, onNavigate, onStartLearning }) {
  const nextSkill = missingSkills[0] || "Your next skill";
  return <div className="page-content dashboard-page"><section className="welcome-banner"><div><span className="journey-badge"><span /> Career journey in progress</span><h2>Good morning, {name || "Student"}! <span>👋</span></h2><p>Let's take the next step toward your dream career.</p></div><div className="welcome-mark"><GraduationCap size={53} /></div></section><section className="stats-grid"><StatCard icon={Target} title="Job Readiness Score" value={`${score}/100`} subtitle="Keep improving your skills" tone="purple" /><StatCard icon={CheckCircle2} title="Skills Matched" value={matchedCount} subtitle={`Out of ${requiredCount} required skills`} tone="green" /><StatCard icon={BookOpen} title="Skills to Develop" value={missingSkills.length} subtitle="Skills remaining" tone="orange" /><StatCard icon={TrendingUp} title="Learning Progress" value={`${roadmapProgress}%`} subtitle="Complete your roadmap" tone="blue" /></section><div className="dashboard-grid"><section className="dashboard-card readiness-card"><div className="card-heading"><div><p className="eyebrow">CURRENT SNAPSHOT</p><h3>Your Career Readiness</h3><p>{job}</p></div><span className="card-menu">•••</span></div><div className="readiness-body"><div className="large-score-ring" style={{ "--score": `${score * 3.6}deg` }}><strong>{score}</strong><span>/100</span></div><div><h4>{score >= 70 ? "Strong foundation" : "You're making progress!"}</h4><p>Strengthen your missing skills to improve your readiness.</p><button className="blue-button" onClick={() => onNavigate("analyzer")}>View skill analysis <ChevronRight size={16} /></button></div></div></section><section className="dashboard-card next-step-card"><div className="card-heading"><div><p className="eyebrow">RECOMMENDED NEXT STEP</p><h3>Your Next Step</h3></div><span className="recommend-icon"><Target size={18} /></span></div><div className="next-step-content"><div className="step-skill-icon"><CodeIcon /></div><h4>Learn {nextSkill}</h4><p>Build a strong foundation in {nextSkill} to prepare for {job.toLowerCase()}.</p><button className="purple-button" onClick={() => nextSkill !== "Your next skill" && onStartLearning(nextSkill)}>Start learning <ChevronRight size={16} /></button><button className="text-button" onClick={() => onNavigate("roadmap")}>View roadmap <ChevronRight size={15} /></button></div></section></div><section className="dashboard-card journey-card"><div className="card-heading"><div><p className="eyebrow">YOUR PROGRESS</p><h3>Your Learning Journey</h3></div><button className="text-button" onClick={() => onNavigate("roadmap")}>View roadmap <ChevronRight size={15} /></button></div><div className="journey-track"><JourneyStep icon={Target} label="Analyze skills" active /><JourneyStep icon={BookOpen} label="Learn missing skills" active={roadmapProgress > 0} /><JourneyStep icon={Award} label="Pass skill exams" active={roadmapProgress === 100} /><JourneyStep icon={Rocket} label="Become job ready" active={roadmapProgress === 100} last /></div></section></div>;
}

function CodeIcon() { return <span className="code-icon">&lt;/&gt;</span>; }
function JourneyStep({ icon: Icon, label, active, last }) { return <div className={`journey-step ${active ? "active" : ""}`}><span className="journey-icon"><Icon size={17} /></span><strong>{label}</strong>{!last && <i />}</div>; }

/* function ProfileView({ name, setName, email, setEmail, college, setCollege, degree, setDegree, job, setJob, experience, setExperience, careerGoal, setCareerGoal, skills, setSkills, onAnalyze, onSave }) {
    return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">PERSONALIZED PROFILE</p><h2>Student Profile</h2><p>Tell us about yourself so we can personalize your career journey.</p></div><section className="form-card card"><div className="form-section-title"><CircleUserRound size={18} /><h3>Personal information</h3></div><div className="profile-form-grid"><Field label="Full name" value={name} onChange={setName} placeholder="Your name" /><Field label="Email address" value={email} onChange={setEmail} placeholder="Not added" /><Field label="College / University" value={college} onChange={setCollege} placeholder="Your institution" /><Field label="Degree / Branch" value={degree} onChange={setDegree} placeholder="Your degree or branch" />
      <Field label="Experience level" type="select" value={experience} onChange={setExperience} options={["Not selected", "Student", "Entry level", "Intermediate"]} /><Field label="Career goal" value={careerGoal} onChange={setCareerGoal} placeholder="The role you want next" wide /></div><div className="form-section-title"><GraduationCap size={18} /><h3>Skills and career goal</h3></div><div className="profile-form-grid"><Field label="Technical skills" value={skills} onChange={setSkills} placeholder="React, Python, SQL, Git" wide /><Field label="Target job" type="select" value={job} onChange={setJob} options={Object.keys(jobs)} /><Field label="Soft skills" placeholder="Communication, teamwork" /><Field label="Preferred industry" placeholder="Technology, fintech, healthcare" /><Field label="Career goal" placeholder="The role you want next" wide /></div>
  const [resume, setResume] = useState("");
  return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">PERSONALIZED PROFILE</p><h2>Student Profile</h2><p>Tell us about yourself so we can personalize your career journey.</p></div><section className="form-card card"><div className="form-section-title"><CircleUserRound size={18} /><h3>Personal information</h3></div><div className="profile-form-grid"><Field label="Full name" value={name} onChange={setName} placeholder="e.g. Sai Morgan" /><Field label="Email address" value={email} onChange={setEmail} placeholder="you@example.com" /><Field label="College / University" value={college} onChange={setCollege} placeholder="Your institution" /><Field label="Degree / Branch" value={degree} onChange={setDegree} placeholder="B.Tech Computer Science" /></div><div className="form-section-title"><GraduationCap size={18} /><h3>Skills and career goal</h3></div><div className="profile-form-grid"><Field label="Technical skills" value={skills} onChange={setSkills} placeholder="React, Python, SQL, Git" wide /><Field label="Target job" type="select" value={job} onChange={setJob} options={Object.keys(jobs)} /><Field label="Soft skills" placeholder="Communication, teamwork" /><Field label="Preferred industry" placeholder="Technology, fintech, healthcare" /><Field label="Career goal" placeholder="The role you want next" wide /></div><div className="form-section-title"><FileText size={18} /><h3>Projects and resume</h3></div><div className="profile-form-grid"><Field label="Project name" placeholder="Your best project" /><Field label="Technologies used" placeholder="React, Node.js, PostgreSQL" /><Field label="Project description" placeholder="What did you build?" wide /><label className="resume-upload"><span>Upload resume</span><input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setResume(event.target.files?.[0]?.name || "")} />{resume ? <strong>{resume}</strong> : <small>PDF or DOCX. Resume analysis is optional for this MVP.</small>}</label></div><div className="form-actions"><button className="outline-button">Save profile</button><button className="primary-button" onClick={onAnalyze}>Analyze my skills <ChevronRight size={16} /></button></div></section></div>;
}

} */

/* function LegacyProfileView({ name, setName, email, setEmail, college, setCollege, degree, setDegree, job, setJob, experience, setExperience, careerGoal, setCareerGoal, skills, setSkills, onAnalyze, onSave }) {
  return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">PERSONALIZED PROFILE</p><h2>Student Profile</h2><p>Tell us about yourself so we can personalize your career journey.</p></div><section className="form-card card"><div className="form-section-title"><CircleUserRound size={18} /><h3>Personal information</h3></div><div className="profile-form-grid"><Field label="Full name" value={name} onChange={setName} placeholder="Your name" /><Field label="Email address" value={email} onChange={setEmail} placeholder="Not added" /><Field label="College / University" value={college} onChange={setCollege} placeholder="Your institution" /><Field label="Degree / Branch" value={degree} onChange={setDegree} placeholder="Your degree or branch" /><Field label="Experience level" type="select" value={experience} onChange={setExperience} options={["Not selected", "Student", "Entry level", "Intermediate"]} /><Field label="Target job" type="select" value={job} onChange={setJob} options={Object.keys(jobs)} /><Field label="Career goal" value={careerGoal} onChange={setCareerGoal} placeholder="The role you want next" wide /></div><div className="form-section-title"><GraduationCap size={18} /><h3>Skills and resume</h3></div><div className="profile-form-grid"><Field label="Technical skills" value={skills} onChange={setSkills} placeholder="React, Python, SQL, Git" wide /><label className="resume-upload"><span>Resume note</span><small>Resume analysis is available in the Resume Analyzer page.</small></label></div><div className="form-actions"><button className="outline-button" onClick={onSave}>Save profile</button><button className="primary-button" onClick={onAnalyze}>Analyze my skills <ChevronRight size={16} /></button></div></section></div>;
}

} */

function ProfileView({ name, setName, email, setEmail, college, setCollege, degree, setDegree, job, setJob, experience, setExperience, careerGoal, setCareerGoal, _skills, _setSkills, projects, setProjects, internships, setInternships, courses, setCourses, githubUrl, setGithubUrl, portfolioUrl, setPortfolioUrl, linkedinUrl, setLinkedinUrl, _onAnalyze, onSave }) {
  const [projectDraft, setProjectDraft] = useState({ name: "", description: "", technologies: "", category: "Web", github: "", demo: "", status: "In Progress" });
  const [internshipDraft, setInternshipDraft] = useState({ company: "", role: "", type: "Technical", start: "", end: "", description: "", skills: "", status: "Ongoing", certificate: "", proof: "" });
  const [courseDraft, setCourseDraft] = useState({ name: "", platform: "", url: "", skills: "", status: "Not Started", certificate: "" });
  const [editingProject, setEditingProject] = useState(null);
  const [editingInternship, setEditingInternship] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const updateDraft = (setter, field, value) => setter((previous) => ({ ...previous, [field]: value }));
  const saveItem = (items, setItems, draft, setDraft, editing, setEditing) => { const item = { ...draft, id: editing || Date.now() }; setItems((previous) => editing ? previous.map((entry) => entry.id === editing ? item : entry) : [...previous, item]); setDraft(Object.fromEntries(Object.keys(draft).map((key) => [key, ""]))); setEditing(null); };
  const editItem = (item, setDraft, setEditing) => { setDraft(item); setEditing(item.id); };
  const removeItem = (id, setItems) => setItems((previous) => previous.filter((item) => item.id !== id));
  const textField = (label, draft, setter, field, placeholder) => <label className="profile-mini-field">{label}<input value={draft[field] || ""} onChange={(event) => updateDraft(setter, field, event.target.value)} placeholder={placeholder} /></label>;
  return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">PERSONALIZED PROFILE</p><h2>{name || "Student"}'s Profile</h2><p>Keep your experience, learning, and portfolio evidence ready for your next opportunity.</p></div><section className="form-card card"><div className="profile-form-grid"><Field label="Full name" value={name} onChange={setName} placeholder="Your name" /><Field label="Email address" value={email} onChange={setEmail} placeholder="Not added" /><Field label="College / University" value={college} onChange={setCollege} placeholder="Your institution" /><Field label="Degree / Branch" value={degree} onChange={setDegree} placeholder="Your degree or branch" /><Field label="Experience level" type="select" value={experience} onChange={setExperience} options={["Not selected", "Student", "Entry level", "Intermediate"]} /><Field label="Target job" type="select" value={job} onChange={setJob} options={Object.keys(jobs)} /><Field label="Career goal" value={careerGoal} onChange={setCareerGoal} placeholder="The role you want next" wide /></div><div className="profile-links-row"><Field label="GitHub profile" value={githubUrl} onChange={setGithubUrl} placeholder="https://github.com/username" /><Field label="Portfolio URL" value={portfolioUrl} onChange={setPortfolioUrl} placeholder="https://yourportfolio.dev" /><Field label="LinkedIn URL" value={linkedinUrl} onChange={setLinkedinUrl} placeholder="https://linkedin.com/in/username" /></div><button className="primary-button" onClick={onSave}>Save profile</button></section><section className="profile-data-section card"><div className="section-heading"><div><p className="eyebrow">PROJECT PORTFOLIO</p><h2>Projects</h2></div></div><div className="profile-mini-grid">{textField("Project name", projectDraft, setProjectDraft, "name", "Project name")}{textField("Description", projectDraft, setProjectDraft, "description", "What did you build?")}{textField("Technologies", projectDraft, setProjectDraft, "technologies", "React, SQL, Git")}{textField("GitHub URL", projectDraft, setProjectDraft, "github", "https://github.com/...")}<button className="purple-button" onClick={() => saveItem(projects, setProjects, projectDraft, setProjectDraft, editingProject, setEditingProject)}>{editingProject ? "Save project" : "Add project"}</button></div><div className="profile-card-grid">{projects.map((project) => <article className="profile-item-card" key={project.id}><strong>{project.name || "Untitled project"}</strong><p>{project.description || "No description added."}</p><small>{project.technologies || "Technologies not added"} · {project.status || "In Progress"}</small><div><button className="text-button" onClick={() => editItem(project, setProjectDraft, setEditingProject)}>Edit</button><button className="text-button danger-text" onClick={() => removeItem(project.id, setProjects)}>Delete</button></div></article>)}</div>{!projects.length && <p className="empty-state">No projects added yet. Add one to strengthen your skill analysis.</p>}</section><section className="profile-data-section card"><div className="section-heading"><div><p className="eyebrow">EXPERIENCE EVIDENCE</p><h2>Internships</h2></div></div><div className="profile-mini-grid">{textField("Company", internshipDraft, setInternshipDraft, "company", "Company name")}{textField("Role", internshipDraft, setInternshipDraft, "role", "Internship title")}{textField("Skills learned", internshipDraft, setInternshipDraft, "skills", "React, teamwork")}{textField("Description", internshipDraft, setInternshipDraft, "description", "What did you learn?")}<button className="purple-button" onClick={() => saveItem(internships, setInternships, internshipDraft, setInternshipDraft, editingInternship, setEditingInternship)}>{editingInternship ? "Save internship" : "Add internship"}</button></div><div className="profile-card-grid">{internships.map((internship) => <article className="profile-item-card" key={internship.id}><strong>{internship.company || "Company"} · {internship.role || "Role"}</strong><p>{internship.description || "No description added."}</p><small>{internship.skills || "Skills not added"} · {internship.status || "Ongoing"}</small><div><button className="text-button" onClick={() => editItem(internship, setInternshipDraft, setEditingInternship)}>Edit</button><button className="text-button danger-text" onClick={() => removeItem(internship.id, setInternships)}>Delete</button></div></article>)}</div>{!internships.length && <p className="empty-state">No internships added yet. Explore beginner-friendly opportunities and start building experience.</p>}</section><section className="profile-data-section card"><div className="section-heading"><div><p className="eyebrow">LEARNING EVIDENCE</p><h2>Courses and certifications</h2></div></div><div className="profile-mini-grid">{textField("Course name", courseDraft, setCourseDraft, "name", "Course name")}{textField("Platform", courseDraft, setCourseDraft, "platform", "W3Schools, Coursera")}{textField("Course URL", courseDraft, setCourseDraft, "url", "https://...")}{textField("Skills learned", courseDraft, setCourseDraft, "skills", "JavaScript, React")}{textField("Certificate URL", courseDraft, setCourseDraft, "certificate", "https://...")}<button className="purple-button" onClick={() => saveItem(courses, setCourses, courseDraft, setCourseDraft, editingCourse, setEditingCourse)}>{editingCourse ? "Save course" : "Add course"}</button></div><div className="profile-card-grid">{courses.map((course) => <article className="profile-item-card" key={course.id}><strong>{course.name || "Course"}</strong><p>{course.platform || "Platform not added"}</p><small>{course.skills || "Skills not added"} · {course.status || "Not Started"}</small><div><button className="text-button" onClick={() => editItem(course, setCourseDraft, setEditingCourse)}>Edit</button><button className="text-button danger-text" onClick={() => removeItem(course.id, setCourses)}>Delete</button></div></article>)}</div>{!courses.length && <p className="empty-state">No courses added yet. Add completed or in-progress learning to strengthen your profile.</p>}</section></div>;
}

function Field({ label, value = "", onChange = () => {}, placeholder, wide, type = "text", options = [] }) { return <label className={`field ${wide ? "field-wide" : ""}`}>{label}{type === "select" ? <select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select> : <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />}</label>; }

function CollectionPage({ type, items, setItems }) {
  const [draft, setDraft] = useState({});
  const [editingId, setEditingId] = useState(null);
  const config = {
    projects: { title: "My Projects", empty: "No projects yet. Add a project to build your portfolio.", fields: [["name", "Project name"], ["description", "Description"], ["technologies", "Technologies used"], ["github", "GitHub URL"], ["demo", "Live demo URL"]] },
    internships: { title: "My Internships", empty: "No internships added yet. Explore beginner-friendly opportunities and start building experience.", fields: [["company", "Company name"], ["role", "Role"], ["type", "Internship type"], ["start", "Start date"], ["end", "End date"], ["description", "Description"], ["skills", "Skills learned"], ["certificate", "Certificate URL"]] },
    courses: { title: "My Courses", empty: "No courses yet. Add a course to track your learning progress.", fields: [["name", "Course name"], ["platform", "Platform"], ["url", "Course URL"], ["skills", "Skills learned"], ["progress", "Progress %"], ["certificate", "Certificate URL"]] },
  }[type];
  const beginAdd = () => { setDraft({}); setEditingId(null); };
  const save = () => { if (!Object.values(draft).some(Boolean)) return; const item = { ...draft, id: editingId || Date.now(), status: draft.status || (type === "courses" ? "Not Started" : type === "internships" ? "Ongoing" : "In Progress") }; setItems((previous) => editingId ? previous.map((entry) => entry.id === editingId ? item : entry) : [...previous, item]); setDraft({}); setEditingId(null); };
  const edit = (item) => { setDraft(item); setEditingId(item.id); };
  return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">PERSONAL WORKSPACE</p><h2>{config.title}</h2><p>Manage your {type} using the same profile data used by the analyzer.</p><button className="primary-button" onClick={beginAdd}>+ Add {type.slice(0, -1)}</button></div><section className="collection-editor card"><div className="section-heading"><h2>{editingId ? "Edit item" : `Add ${type.slice(0, -1)}`}</h2></div><div className="collection-fields">{config.fields.map(([field, label]) => <Field key={field} label={label} type={field === "progress" ? "number" : "text"} value={draft[field] || ""} onChange={(value) => setDraft((previous) => ({ ...previous, [field]: value }))} placeholder={label} />)}<Field label="Status" type="select" value={draft.status || ""} onChange={(value) => setDraft((previous) => ({ ...previous, status: value }))} options={type === "courses" ? ["Not Started", "In Progress", "Completed"] : type === "internships" ? ["Ongoing", "Completed"] : ["In Progress", "Completed"]} /></div><div className="form-actions"><button className="outline-button" onClick={() => { setDraft({}); setEditingId(null); }}>Cancel</button><button className="primary-button" onClick={save}>Save {type.slice(0, -1)}</button></div></section>{items.length ? <div className="collection-grid">{items.map((item) => <article className="profile-item-card" key={item.id}><strong>{item.name || item.company || "Untitled"}</strong><p>{item.description || item.role || item.platform || "No details added."}</p><small>{item.technologies || item.skills || "Details pending"} · {item.status || "In Progress"}</small><div><button className="text-button" onClick={() => edit(item)}>Edit</button>{type === "courses" && item.status !== "Completed" && <button className="text-button" onClick={() => setItems((previous) => previous.map((entry) => entry.id === item.id ? { ...entry, status: "Completed", progress: 100 } : entry))}>Mark completed</button>}<button className="text-button danger-text" onClick={() => setItems((previous) => previous.filter((entry) => entry.id !== item.id))}>Delete</button></div></article>)}</div> : <section className="empty-collection card"><BookOpen size={26} /><h3>{config.empty}</h3><button className="outline-button" onClick={beginAdd}>Add your first {type.slice(0, -1)}</button></section>}</div>;
}

function RoadmapView({ job, missingSkills, completedSkills, roadmapProgress, onStartLearning }) { return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">STEP-BY-STEP PLAN</p><h2>Your Personalized Roadmap</h2><p>Follow your step-by-step plan to become job-ready.</p></div><section className="roadmap-overview card"><div><p className="eyebrow">OVERALL PROGRESS</p><strong>{roadmapProgress}%</strong><span>{completedSkills.length} of {missingSkills.length} skills completed</span></div><div className="roadmap-progress-track"><div style={{ width: `${roadmapProgress}%` }} /></div></section><div className="dedicated-roadmap">{missingSkills.length ? missingSkills.map((skill, index) => <article className={`dedicated-roadmap-card ${completedSkills.includes(skill) ? "completed" : ""}`} key={skill}><div className="roadmap-week-number">WEEK {index + 1}</div><div className="roadmap-skill-symbol"><BookOpen size={19} /></div><div className="roadmap-card-copy"><h3>{skill}</h3><p><b>Course:</b> {roadmapData[skill]?.course || `Learn ${skill}`}</p><p><b>Project:</b> {roadmapData[skill]?.project || `Build a ${skill} project`}</p><small><span>◷</span> {roadmapData[skill]?.duration || "1 week"} <i>•</i> {completedSkills.includes(skill) ? "Completed" : job}</small></div><button className={completedSkills.includes(skill) ? "completed-button" : "purple-button"} onClick={() => onStartLearning(skill)}>{completedSkills.includes(skill) ? "✓ Completed" : "Start learning"} <ChevronRight size={15} /></button></article>) : <div className="empty-roadmap">Your current skills cover this role. You are ready to start applying.</div>}</div></div>; }

function SettingsView() { return <div className="page-content form-page"><div className="page-intro"><p className="eyebrow">WORKSPACE PREFERENCES</p><h2>Settings</h2><p>Your vNEXTSTEP workspace is ready for your next step.</p></div><section className="settings-card card"><div className="settings-row"><div><strong>Career journey reminders</strong><p>Keep your learning roadmap visible and actionable.</p></div><span className="toggle on"><i /></span></div><div className="settings-row"><div><strong>Profile visibility</strong><p>Your profile stays local to this MVP.</p></div><span className="toggle"><i /></span></div></section><section className="profile-data-section card"><p className="eyebrow">INTERNSHIP OPPORTUNITIES</p><h2>Where to search</h2><div className="profile-card-grid">{internshipResources.map((resource) => <article className="profile-item-card" key={resource.name}><strong>{resource.name}</strong><p>{resource.description}</p><small>{resource.type} · {resource.area}</small><a className="resource-card-link" href={resource.url} target="_blank" rel="noreferrer">Open opportunities ↗</a></article>)}</div></section></div>; }

function ResumeAnalyzerView({ resumeText, setResumeText, projects, setProjects, jobTitle, setJobTitle, jobDescription, setJobDescription, jobUrl, setJobUrl, detectedSkills, projectSkills, requiredSkills, matchedSkills, missingSkills, onAnalyze, onReset, onStartLearning }) {
  const [fileMessage, setFileMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [validationError, setValidationError] = useState("");
  function addProject() { const id = Date.now(); setProjects((previous) => [...previous, { id, name: "", description: "", technologies: "", link: "" }]); setEditingId(id); }
  function updateProject(id, field, value) { setProjects((previous) => previous.map((project) => project.id === id ? { ...project, [field]: value } : project)); }
  function deleteProject(id) { setProjects((previous) => previous.filter((project) => project.id !== id)); if (editingId === id) setEditingId(null); }
  function handleAnalyze() {
    if (!resumeText.trim()) { setValidationError("Add resume text or load a TXT resume before analyzing."); return; }
    if (!jobDescription.trim()) { setValidationError("Paste a job description before analyzing."); return; }
    setValidationError(""); onAnalyze();
  }
  function handleResumeFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const extension = file.name.toLowerCase().split(".").pop();
    setFileMessage("Reading resume locally...");
    if (extension === "txt") {
      file.text().then((text) => { setResumeText(text); setFileMessage(`${file.name} loaded successfully.`); }).catch(() => setFileMessage("This text file could not be read. Paste the resume text instead."));
      return;
    }
    if (extension === "pdf") {
      file.arrayBuffer().then(async (buffer) => {
        const document = await pdfjsLib.getDocument({ data: buffer, disableWorker: true }).promise;
        const pages = [];
        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
          const page = await document.getPage(pageNumber);
          const content = await page.getTextContent();
          pages.push(content.items.map((item) => item.str).join(" "));
        }
        setResumeText(pages.join("\n"));
        setFileMessage(`${file.name} loaded successfully.`);
      }).catch(() => setFileMessage("This PDF could not be read. Paste the resume text instead."));
      return;
    }
    if (extension === "docx") {
      file.arrayBuffer().then((buffer) => mammoth.extractRawText({ arrayBuffer: buffer })).then((result) => { setResumeText(result.value); setFileMessage(`${file.name} loaded successfully.`); }).catch(() => setFileMessage("This DOCX could not be read. Paste the resume text instead."));
      return;
    }
    setFileMessage("Unsupported file type. Use a TXT, PDF, or DOCX file, or paste the resume text.");
  }
  const priorityOrder = { High: 0, Medium: 1, Low: 2 };
  const sortedMissingSkills = [...missingSkills].sort((first, second) => priorityOrder[getSkillPriority(first, jobDescription)] - priorityOrder[getSkillPriority(second, jobDescription)]);
  return <div className="page-content analyzer-page"><div className="page-intro analyzer-title-row"><div><p className="eyebrow">DVPS28 / CAREER INTELLIGENCE</p><h2>Resume Analyzer</h2><p>Combine your resume, projects, and a real job description to reveal the skills that matter next.</p></div><button className="outline-button" onClick={onReset}>Reset analysis</button></div><div className="analyzer-input-grid"><section className="analysis-input-card card"><div className="analysis-section-heading"><FileText size={18} /><div><h3>Resume text</h3><p>Upload a TXT file or paste your resume.</p></div></div><label className="resume-file-input"><span>Choose resume file</span><input type="file" accept=".txt,.pdf,.doc,.docx" onChange={handleResumeFile} /></label>{fileMessage && <p className="file-message">{fileMessage}</p>}<textarea value={resumeText} onChange={(event) => setResumeText(event.target.value)} placeholder="Paste your resume text here..." /></section><section className="analysis-input-card card"><div className="analysis-section-heading"><BriefcaseBusiness size={18} /><div><h3>Job description</h3><p>Paste the posting text. URLs are saved for reference only.</p></div></div><input value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} placeholder="Job title (optional)" /><input value={jobUrl} onChange={(event) => setJobUrl(event.target.value)} placeholder="Job posting URL (optional)" /><textarea value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the job description here..." /></section></div><section className="projects-input card"><div className="section-heading"><div className="section-icon purple"><Rocket size={18} /></div><div><p className="eyebrow">PROJECT EVIDENCE</p><h2>Your projects</h2></div><button className="outline-button" onClick={addProject}>+ Add project</button></div>{projects.length === 0 && <p className="empty-state">Add projects to detect practical skills from what you have built.</p>}{projects.map((project) => <article className={`project-row ${editingId === project.id ? "editing" : ""}`} key={project.id}><div className="project-fields"><input readOnly={editingId !== project.id} value={project.name} onChange={(event) => updateProject(project.id, "name", event.target.value)} placeholder="Project name" /><input readOnly={editingId !== project.id} value={project.technologies} onChange={(event) => updateProject(project.id, "technologies", event.target.value)} placeholder="Technologies used" /><textarea readOnly={editingId !== project.id} value={project.description} onChange={(event) => updateProject(project.id, "description", event.target.value)} placeholder="Project description" /><input readOnly={editingId !== project.id} value={project.link} onChange={(event) => updateProject(project.id, "link", event.target.value)} placeholder="GitHub or demo link" /></div><div className="project-actions"><button className="text-button" onClick={() => setEditingId(editingId === project.id ? null : project.id)}>{editingId === project.id ? "Save" : "Edit"}</button><button className="text-button danger-text" onClick={() => deleteProject(project.id)}>Delete</button></div></article>)}</section>{validationError && <div className="validation-message">{validationError}</div>}<button className="primary-button analyze-resume-button" onClick={handleAnalyze}>Analyze skill gap <ChevronRight size={16} /></button>{detectedSkills.length + projectSkills.length + requiredSkills.length > 0 && <section className="analysis-results"><div className="analysis-kpi-grid"><AnalysisKpi label="Skill match" value={`${requiredSkills.length ? Math.round((matchedSkills.length / requiredSkills.length) * 100) : 0}%`} tone="purple" /><AnalysisKpi label="Matched skills" value={matchedSkills.length} tone="green" /><AnalysisKpi label="Missing skills" value={missingSkills.length} tone="orange" /><AnalysisKpi label="High-priority gaps" value={sortedMissingSkills.filter((skill) => getSkillPriority(skill, jobDescription) === "High").length} tone="red" /></div><div className="analysis-result-grid"><AnalysisSkillGroup title="Detected from resume" skills={detectedSkills} tone="green" /><AnalysisSkillGroup title="Detected from projects" skills={projectSkills} tone="purple" /><AnalysisSkillGroup title="Required by job" skills={requiredSkills} tone="blue" /><section className="analysis-missing card"><p className="eyebrow">PERSONALIZED ROADMAP</p><h3>{jobTitle || "Your next learning steps"}</h3>{sortedMissingSkills.length ? sortedMissingSkills.map((skill) => <button className="priority-skill" key={skill} onClick={() => onStartLearning(skill)}><span><strong>{skill}</strong><small>{learningData[skill]?.description || "Build this skill for your target role."} · {roadmapData[skill]?.duration || "1 week"}</small></span><em className={getSkillPriority(skill, jobDescription)}>{getSkillPriority(skill, jobDescription)} priority</em><ChevronRight size={15} /></button>) : <p className="empty-state">No missing skills detected from this job description.</p>}</section></div></section>}</div>;
}

function AnalysisSkillGroup({ title, skills, tone }) { return <section className="analysis-skill-group card"><p className="eyebrow">{title}</p><div className="analysis-tags">{skills.length ? skills.map((skill) => <span className={`analysis-tag ${tone}`} key={skill}>{skill}</span>) : <span className="empty-state">No skills detected yet.</span>}</div></section>; }
function AnalysisKpi({ label, value, tone }) { return <article className={`analysis-kpi card ${tone}`}><small>{label}</small><strong>{value}</strong></article>; }

function WorkspaceApp({ currentUser, initialUserData, onLogout }) {
  const storedData = initialUserData || {};
  const [name, setName] = useState(storedData.name || currentUser.name || "");
  const [email, setEmail] = useState(storedData.email || currentUser.email || "");
  const [college, setCollege] = useState(storedData.college || "");
  const [degree, setDegree] = useState(storedData.degree || "");
  const [experience, setExperience] = useState(storedData.experience || "Not selected");
  const [careerGoal, setCareerGoal] = useState(storedData.careerGoal || "");
  const [skills, setSkills] = useState(storedData.skills || "");
  const [job, setJob] = useState(storedData.job || "Software Engineer");
  const [analyzed, setAnalyzed] = useState(storedData.analyzed || false);
  const [completedSkills, setCompletedSkills] = useState(storedData.completedSkills || []);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [learningSkill, setLearningSkill] = useState(null);
  const [learningStatuses, setLearningStatuses] = useState(storedData.learningStatuses || {});
  const [learningProgress, setLearningProgress] = useState(storedData.learningProgress || {});
  const [passedSkills, setPassedSkills] = useState(storedData.passedSkills || []);
  const [examAttempts, setExamAttempts] = useState(storedData.examAttempts || {});
  const [examScores, setExamScores] = useState(storedData.examScores || {});
  const [recentActivity, setRecentActivity] = useState(storedData.recentActivity || []);
  const [resumeText, setResumeText] = useState(storedData.resumeText || "");
  const [projects, setProjects] = useState(storedData.projects || []);
  const [internships, setInternships] = useState(storedData.internships || []);
  const [courses, setCourses] = useState(storedData.courses || []);
  const [githubUrl, setGithubUrl] = useState(storedData.githubUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(storedData.portfolioUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(storedData.linkedinUrl || "");
  const [jobDescription, setJobDescription] = useState(storedData.jobDescription || "");
  const [jobTitle, setJobTitle] = useState(storedData.jobTitle || "");
  const [jobUrl, setJobUrl] = useState(storedData.jobUrl || "");
  const [detectedResumeSkills, setDetectedResumeSkills] = useState(storedData.detectedResumeSkills || []);
  const [detectedProjectSkills, setDetectedProjectSkills] = useState(storedData.detectedProjectSkills || []);
  const [detectedJobSkills, setDetectedJobSkills] = useState(storedData.detectedJobSkills || []);
  const [successMessage, setSuccessMessage] = useState("");
  const [view, setView] = useState("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const requiredSkills = jobs[job];

  const studentSkills = [...new Set([
    ...skills
    .split(",")
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean),
    ...detectedResumeSkills.map((skill) => skill.toLowerCase()),
    ...detectedProjectSkills.map((skill) => skill.toLowerCase()),
    ...detectSkills(internships.map((item) => `${item.skills} ${item.description}`).join(" ")).map((skill) => skill.toLowerCase()),
    ...detectSkills(courses.map((item) => `${item.skills} ${item.name}`).join(" ")).map((skill) => skill.toLowerCase()),
  ])];

  const activeRequiredSkills = detectedJobSkills.length ? detectedJobSkills : requiredSkills;

  const matchedSkills = activeRequiredSkills.filter((skill) =>
    studentSkills.includes(skill.toLowerCase()) || completedSkills.includes(skill)
  );

  const roadmapSkills = activeRequiredSkills.filter(
    (skill) => !studentSkills.includes(skill.toLowerCase())
  );
  const missingSkills = roadmapSkills.filter((skill) => !completedSkills.includes(skill));

  const completedMissingSkills = roadmapSkills.filter((skill) => completedSkills.includes(skill));
  const score = Math.max(0, Math.min(100, Math.round((matchedSkills.length / activeRequiredSkills.length) * 100)));
  const completedRoadmapSkills = completedMissingSkills;
  const progress = roadmapSkills.length === 0
    ? 100
    : Math.round((completedRoadmapSkills.length / roadmapSkills.length) * 100);

  useEffect(() => {
    try {
      window.localStorage.setItem(userDataKey(currentUser.email), JSON.stringify({
        name, email, college, degree, experience, careerGoal, skills, job, analyzed, completedSkills, learningStatuses,
        learningProgress, passedSkills, examAttempts, examScores, recentActivity,
        resumeText, projects, internships, courses, githubUrl, portfolioUrl, linkedinUrl, jobTitle, jobDescription, jobUrl, detectedResumeSkills,
        detectedProjectSkills, detectedJobSkills, readinessScore: score, roadmapProgress: progress,
      }));
    } catch {
      // The app remains usable when browser storage is unavailable.
    }
  }, [currentUser.email, name, email, college, degree, experience, careerGoal, skills, job, analyzed, completedSkills, learningStatuses, learningProgress, passedSkills, examAttempts, examScores, recentActivity, resumeText, projects, internships, courses, githubUrl, portfolioUrl, linkedinUrl, jobTitle, jobDescription, jobUrl, detectedResumeSkills, detectedProjectSkills, detectedJobSkills, score, progress]);

  function updateLearning(skill, nextProgress, nextStatus) {
    setLearningProgress((previous) => ({ ...previous, [skill]: nextProgress }));
    setLearningStatuses((previous) => ({ ...previous, [skill]: nextStatus }));
  }

  function completeSkill(skill) {
    if (!passedSkills.includes(skill) || completedSkills.includes(skill)) return;
    setCompletedSkills((previous) => previous.includes(skill) ? previous : [...previous, skill]);
    updateLearning(skill, 100, "completed");
    setPassedSkills((previous) => previous.filter((item) => item !== skill));
    setRecentActivity((previous) => [{ id: `${skill}-${Date.now()}`, message: `${skill} completed`, time: "Just now" }, ...previous].slice(0, 5));
    setSuccessMessage(`${skill} completed. Your readiness score has been updated.`);
    setLearningSkill(null);
  }

  function markExamPassed(skill) {
    setPassedSkills((previous) => previous.includes(skill) ? previous : [...previous, skill]);
    updateLearning(skill, 100, "exam-available");
    setSuccessMessage(`${skill} exam passed. Mark it complete to finish this milestone.`);
  }

  function recordExamResult(skill, result) {
    setExamAttempts((previous) => ({ ...previous, [skill]: (previous[skill] || 0) + 1 }));
    setExamScores((previous) => ({ ...previous, [skill]: result.score }));
    if (!result.passed) setSuccessMessage(`${skill} exam attempt saved. Review the resources and try again.`);
  }

  function analyzeSkills() {
    setAnalyzed(true);
    setView("analyzer");
  }

  function analyzeResume() {
    const resumeSkills = detectSkills(resumeText);
    const projectSkills = detectSkills(projects.map((project) => `${project.name} ${project.description} ${project.technologies}`).join(" "));
    const experienceSkills = detectSkills([...internships, ...courses].map((item) => `${item.skills || ""} ${item.description || ""} ${item.name || ""}`).join(" "));
    const jobSkills = detectSkills(jobDescription);
    setDetectedResumeSkills(resumeSkills);
    setDetectedProjectSkills([...new Set([...projectSkills, ...experienceSkills])]);
    setDetectedJobSkills(jobSkills);
    setAnalyzed(true);
    setSuccessMessage(jobSkills.length ? "Resume, projects, and job description analyzed." : "Resume and projects analyzed. Add more job description text for a targeted gap analysis.");
  }

  function resetAnalysis() {
    if (!window.confirm("Reset this resume and job analysis? Your learning and exam progress will be kept.")) return;
    setResumeText("");
    setProjects([]);
    setJobTitle("");
    setJobDescription("");
    setJobUrl("");
    setDetectedResumeSkills([]);
    setDetectedProjectSkills([]);
    setDetectedJobSkills([]);
    setSuccessMessage("Analysis inputs reset. Your learning progress is still saved.");
  }

  return (
    <div className="app">
      <Sidebar view={view} setView={setView} open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} userName={name || currentUser.name} onLogout={onLogout} />
      {mobileNavOpen && <button className="nav-overlay" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <div className="app-shell"><Topbar view={view} onMenu={() => setMobileNavOpen(true)} userName={name || currentUser.name} userEmail={email} onProfile={() => setView("profile")} />
      {learningSkill ? <SkillLearningScreen skill={learningSkill} status={learningStatuses[learningSkill] || "not-started"} progress={learningProgress[learningSkill] || 0} passed={passedSkills.includes(learningSkill)} onStartCourse={updateLearning} onExamPassed={markExamPassed} onExamResult={recordExamResult} onComplete={completeSkill} onClose={() => setLearningSkill(null)} /> : interviewOpen ? <InterviewScreen job={job} onClose={() => { setInterviewOpen(false); setView("dashboard"); }} /> : view === "dashboard" ? <DashboardHome name={name} job={job} score={score} matchedCount={matchedSkills.length} requiredCount={activeRequiredSkills.length} roadmapProgress={progress} missingSkills={missingSkills} onNavigate={setView} onStartLearning={setLearningSkill} /> : view === "profile" ? <ProfileView name={name} setName={setName} email={email} setEmail={setEmail} college={college} setCollege={setCollege} degree={degree} setDegree={setDegree} job={job} setJob={setJob} experience={experience} setExperience={setExperience} careerGoal={careerGoal} setCareerGoal={setCareerGoal} skills={skills} setSkills={setSkills} projects={projects} setProjects={setProjects} internships={internships} setInternships={setInternships} courses={courses} setCourses={setCourses} githubUrl={githubUrl} setGithubUrl={setGithubUrl} portfolioUrl={portfolioUrl} setPortfolioUrl={setPortfolioUrl} linkedinUrl={linkedinUrl} setLinkedinUrl={setLinkedinUrl} onAnalyze={analyzeSkills} onSave={() => setSuccessMessage("Profile saved successfully.")} /> : view === "resume-analyzer" ? <ResumeAnalyzerView resumeText={resumeText} setResumeText={setResumeText} projects={projects} setProjects={setProjects} jobTitle={jobTitle} setJobTitle={setJobTitle} jobDescription={jobDescription} setJobDescription={setJobDescription} jobUrl={jobUrl} setJobUrl={setJobUrl} detectedSkills={detectedResumeSkills} projectSkills={detectedProjectSkills} requiredSkills={activeRequiredSkills} matchedSkills={matchedSkills} missingSkills={roadmapSkills.filter((skill) => !completedSkills.includes(skill))} onAnalyze={analyzeResume} onReset={resetAnalysis} onStartLearning={(skill) => setLearningSkill(skill)} /> : view === "roadmap" ? <RoadmapView job={job} missingSkills={roadmapSkills} completedSkills={completedSkills} roadmapProgress={progress} onStartLearning={setLearningSkill} /> : view === "interview" ? <InterviewScreen job={job} onClose={() => setView("dashboard")} /> : view === "settings" ? <SettingsView /> : <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
            <h1>Turn your skills into <em>momentum.</em></h1>
            <p className="hero-description">
              A focused plan to close your skill gaps, build proof of work, and walk into your next interview ready.
            </p>
          </div>
          <div className="hero-stat"><strong>01</strong><span>Profile<br />to progress</span></div>
        </section>

        <section className="profile-card card">
          <div className="section-heading">
            <div className="section-icon">✦</div>
            <div><p className="eyebrow">STEP 01</p><h2>Build your profile</h2></div>
            <span className="heading-note">Takes less than a minute</span>
          </div>
          <div className="form-grid">
            <div className="field"><label>Your name</label>
              <input placeholder="e.g. Alex Morgan" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field"><label>Degree / branch</label>
              <input placeholder="e.g. B.Tech Computer Science" value={degree} onChange={(e) => setDegree(e.target.value)} />
            </div>
            <div className="field field-wide"><label>Your current skills <span>Separate with commas</span></label>
              <input placeholder="React, Python, SQL, Git" value={skills} onChange={(e) => setSkills(e.target.value)} />
            </div>
            <div className="field"><label>Target role</label>
              <select value={job} onChange={(e) => setJob(e.target.value)}>
                {Object.keys(jobs).map((jobName) => <option key={jobName}>{jobName}</option>)}
              </select>
            </div>
          </div>
          <button className="primary-button" onClick={analyzeSkills}>Analyze my skills <span>→</span></button>
        </section>

        {analyzed && (
          <>
            <section className="overview-grid">
              <div className="welcome-panel">
                <p className="eyebrow">YOUR SNAPSHOT</p>
                <h2>Ready when you are, {name || "Student"}.</h2>
                <p>{degree || "Your academic profile"} <span className="dot-separator">•</span> {job}</p>
                <div className="mini-stats"><div><strong>{matchedSkills.length}</strong><span>skills matched</span></div><div><strong>{missingSkills.length}</strong><span>to develop</span></div></div>
              </div>
              <div className="score-panel card">
                <div className="score-ring" style={{ "--score": `${score * 3.6}deg` }}><strong>{score}</strong><span>/ 100</span></div>
                <div><p className="eyebrow">JOB READINESS</p><h3>{score >= 70 ? "Strong foundation" : "Great place to start"}</h3><p>Based on the skills needed for your target role.</p></div>
              </div>
            </section>

            {successMessage && <div className="success-banner">✓ {successMessage}<button onClick={() => setSuccessMessage("")}>Dismiss</button></div>}

            <section className="card skill-card">
              <div className="section-heading"><div className="section-icon purple">⌁</div><div><p className="eyebrow">STEP 02</p><h2>Your skill map</h2></div><span className="role-pill">{job}</span></div>
              <div className="skill-columns"><div><h3><span className="legend-dot green" /> You already have</h3><div className="tags">{matchedSkills.length ? matchedSkills.map((skill) => <span className="tag matched" key={skill}>✓ {skill}</span>) : <p className="empty-state">Add your current skills above to see matches.</p>}</div></div><div><h3><span className="legend-dot orange" /> Your next opportunities</h3><div className="tags">{missingSkills.length ? missingSkills.map((skill) => <span className={`tag ${completedSkills.includes(skill) ? "completed-tag" : "missing"}`} key={skill}>{completedSkills.includes(skill) ? "✓" : "+"} {skill}</span>) : <p className="empty-state">You have covered every required skill.</p>}</div></div></div>
              <div className="learning-skill-grid">{missingSkills.map((skill) => { const skillStatus = learningStatuses[skill] || (completedSkills.includes(skill) ? "completed" : "not-started"); return <button className={`learning-skill-card ${skillStatus}`} key={skill} onClick={() => setLearningSkill(skill)}><div className="skill-card-top"><span className="skill-card-icon">{skillStatus === "completed" ? "✓" : "✦"}</span><span className={`status-text ${skillStatus}`}>{skillStatus === "completed" ? "Completed" : skillStatus === "in-progress" ? "In Progress" : "Not Started"}</span></div><h3>{skill}</h3><p>{learningData[skill]?.description || `Build practical ${skill} skills.`}</p><div className="skill-card-progress"><span><span style={{ width: `${learningProgress[skill] || (skillStatus === "completed" ? 100 : 0)}%` }} /></span><strong>{learningProgress[skill] || (skillStatus === "completed" ? 100 : 0)}%</strong></div><span className="learning-card-action">{skillStatus === "not-started" ? "Start learning" : "Open learning plan"} <b>→</b></span></button>; })}</div>
            </section>

            <section className="card roadmap-section">
              <div className="section-heading"><div className="section-icon orange-icon">↗</div><div><p className="eyebrow">STEP 03</p><h2>Your personalized roadmap</h2></div><span className="heading-note">Built for {job}</span></div>
              <div className="progress-header"><div><strong>{progress}%</strong><span> roadmap complete</span></div><span>{completedRoadmapSkills.length} of {missingSkills.length} milestones</span></div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
              {progress === 100 && <div className="complete-message">🎉 Your roadmap is complete!</div>}
              <div className="roadmap-container">
                {missingSkills.length ? missingSkills.map((skill, index) => {
                  const details = roadmapData[skill] || { course: `Learn ${skill}`, project: `Build a project using ${skill}`, duration: "1 week" };
                  const completed = completedSkills.includes(skill);
                  const skillStatus = learningStatuses[skill] || (completed ? "completed" : "not-started");
                  return <div className={`roadmap-card ${completed ? "completed" : ""}`} key={skill}>
                    <div className="roadmap-number">{completed ? "✓" : String(index + 1).padStart(2, "0")}</div>
                    <div className="roadmap-content"><span className="roadmap-week">WEEK {index + 1} <i>• {details.duration}</i></span><h3>Master {skill}</h3><div className="roadmap-details"><span><b>Course</b>{details.course}</span><span><b>Build</b>{details.project}</span></div><div className="roadmap-actions"><button className={completed ? "completed-button" : "secondary-button"} onClick={() => setLearningSkill(skill)}>{completed ? "✓ Completed" : "Start learning"}</button>{!completed && skillStatus === "in-progress" && <button className="exam-roadmap-button" onClick={() => setLearningSkill(skill)}>Take skill exam</button>}{!completed && passedSkills.includes(skill) && <button className="complete-roadmap-button" onClick={() => completeSkill(skill)}>Mark as completed</button>}</div></div>
                  </div>;
                }) : <div className="empty-roadmap">Your current skills cover this role. You are ready to start applying.</div>}
              </div>
            </section>

            <section className="card interview-section">
              <div className="interview-copy"><p className="eyebrow">FINAL STEP</p><h2>Practice before you perform.</h2><p>Build confidence with five questions tailored to the role you want next.</p><button className="dark-button" onClick={() => setInterviewOpen(true)}>Start mock interview <span>→</span></button></div>
              <div className="interview-visual"><span className="mic-icon">◉</span><strong>5 questions</strong><span>focused practice</span></div>
            </section>
          </>
        )}
      </main>}
      </div>
    </div>
  );
}

function AuthShell({ mode, onModeChange, onLogin, onRegister, onReset, onVerifyOtp, onResendOtp, onChangeEmail, pendingVerification, message }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) { setForm((previous) => ({ ...previous, [field]: value })); setError(""); }
  function submit(event) {
    event.preventDefault();
    setError("");
    if (mode === "welcome") { onModeChange("register"); return; }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError("Enter a valid email address."); return; }
    if (mode === "login" && !form.password) { setError("Enter your password."); return; }
    if (mode === "register") {
      if (!form.name.trim()) { setError("Enter your full name."); return; }
      if (form.password.length < 8) { setError("Use at least 8 characters for your password."); return; }
      if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }
    }
    if (mode === "reset" && form.password.length < 8) { setError("Use at least 8 characters for your new password."); return; }
    setLoading(true);
    window.setTimeout(() => { setLoading(false); if (mode === "login") onLogin(form.email, form.password, remember); if (mode === "register") onRegister(form); if (mode === "reset") onReset(form.email, form.password); }, 250);
  }

  if (mode === "otp") return <OtpVerification pendingVerification={pendingVerification} message={message} onVerify={onVerifyOtp} onResend={onResendOtp} onChangeEmail={onChangeEmail} onBack={() => onModeChange("login")} />;

  if (mode === "welcome") return <div className="auth-page"><div className="auth-brand"><span><Rocket size={17} /></span> vNEXTSTEP</div><section className="welcome-auth-card"><div className="welcome-auth-icon"><Rocket size={30} /></div><p className="eyebrow">YOUR CAREER, IN MOTION</p><h1>Find your next step.</h1><p>Build job-ready skills, follow a focused roadmap, and practice with confidence.</p><button className="auth-primary" onClick={() => onModeChange("register")}>Start your career journey <ChevronRight size={17} /></button><button className="auth-secondary" onClick={() => onModeChange("login")}>Continue to dashboard</button><small>Demo authentication: account data is stored locally in this browser.</small></section></div>;

  const title = mode === "register" ? "Create your account" : mode === "reset" ? "Reset your password" : "Welcome back";
  const subtitle = mode === "register" ? "Start building your path to the first job." : mode === "reset" ? "Set a new password for your local demo account." : "Sign in to continue your career journey.";
  return <div className="auth-page"><div className="auth-brand"><span><Rocket size={17} /></span> vNEXTSTEP</div><section className="auth-card"><div className="auth-card-heading"><p className="eyebrow">vNEXTSTEP</p><h1>{title}</h1><p>{subtitle}</p></div>{message && <div className="auth-success">{message}</div>}{error && <div className="auth-error">{error}</div>}<form onSubmit={submit}>{mode === "register" && <label>Full name<input autoComplete="name" value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Your name" /></label>}<label>Email address<input type="email" autoComplete="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="you@example.com" /></label>{mode !== "reset" && <label>Password<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(event) => update("password", event.target.value)} placeholder="At least 8 characters" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>}{mode === "register" && <label>Confirm password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)} placeholder="Repeat your password" /></label>}{mode === "reset" && <label>New password<input type="password" autoComplete="new-password" value={form.password} onChange={(event) => update("password", event.target.value)} placeholder="At least 8 characters" /></label>}{mode === "login" && <div className="auth-options"><label className="checkbox-label"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label><button type="button" className="auth-link" onClick={() => { setError(""); onModeChange("reset"); }}>Forgot password?</button></div>}<button className="auth-primary" disabled={loading}>{loading ? "Please wait..." : mode === "register" ? "Create account" : mode === "reset" ? "Save new password" : "Log in"} <ChevronRight size={17} /></button></form><p className="auth-switch">{mode === "register" ? "Already have an account?" : "Need an account?"} <button className="auth-link" onClick={() => onModeChange(mode === "register" ? "login" : "register")}>{mode === "register" ? "Log in" : "Register"}</button></p>{mode === "reset" && <button className="auth-back" onClick={() => onModeChange("login")}>← Back to login</button>}<small className="auth-note">Demo authentication only. Never use real passwords here.</small></section></div>;
}

function OtpVerification({ pendingVerification, message, onVerify, onResend, onChangeEmail, onBack }) {
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(() => Math.max(0, Math.ceil((pendingVerification.expiresAt - Date.now()) / 1000)));
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setSecondsLeft(Math.max(0, Math.ceil((pendingVerification.expiresAt - Date.now()) / 1000))), 1000);
    return () => window.clearInterval(timer);
  }, [pendingVerification.expiresAt]);

  function verify(event) {
    event.preventDefault();
    const result = onVerify(otp);
    if (!result.ok) { setError(result.message); setOtp(""); }
  }

  function resend() { onResend(); setOtp(""); setError(""); }
  const attemptsLeft = Math.max(0, 5 - pendingVerification.attempts);
  return <div className="auth-page"><div className="auth-brand"><span><Rocket size={17} /></span> vNEXTSTEP</div><section className="auth-card otp-card"><div className="otp-icon"><span>✦</span></div><div className="auth-card-heading"><p className="eyebrow">SECURE DEMO CHECK</p><h1>Verify your account</h1><p>Enter the six-digit code generated for <strong>{pendingVerification.email}</strong>.</p></div><div className="otp-demo-note">Demo OTP verification. Real email/SMS delivery requires a backend or authentication provider.<strong>Demo OTP: {pendingVerification.otp}</strong></div>{message && <div className="auth-success">{message}</div>}{error && <div className="auth-error">{error}</div>}<form onSubmit={verify}><label>Six-digit OTP<input className="otp-input" inputMode="numeric" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, ""))} placeholder="000000" autoComplete="one-time-code" /></label><p className={`otp-timer ${secondsLeft === 0 ? "expired" : ""}`}>{secondsLeft ? `Code expires in 00:${String(secondsLeft).padStart(2, "0")}` : "This code has expired"} · {attemptsLeft} attempts left</p><button className="auth-primary" disabled={otp.length !== 6 || secondsLeft === 0 || attemptsLeft === 0}>{attemptsLeft === 0 ? "Request a new code" : "Verify OTP"} <ChevronRight size={17} /></button></form><div className="otp-actions"><button className="auth-link" onClick={resend}>Resend OTP</button><button className="auth-link" onClick={onChangeEmail}>Change email</button></div><button className="auth-back" onClick={onBack}>← Back to login</button></section></div>;
}

function App() {
  const [session, setSession] = useState(readSession);
  const [authMode, setAuthMode] = useState(() => (readSession() ? "login" : "welcome"));
  const [authMessage, setAuthMessage] = useState("");
  const [pendingVerification, setPendingVerification] = useState(null);

  function saveSession(user, remember = true) {
    const safeUser = { email: user.email, name: user.name };
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    (remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, JSON.stringify(safeUser));
    setSession(safeUser);
    setAuthMessage("");
  }

  function beginVerification(type, user, remember = true) {
    const verification = createOtp(user.email, type, user, remember);
    setPendingVerification(verification);
    setAuthMessage("A demo OTP has been generated for verification.");
    setAuthMode("otp");
  }

  function handleRegister(form) {
    const email = form.email.trim().toLowerCase();
    const users = readUsers();
    if (users[email]) { setAuthMessage("An account with that email already exists."); setAuthMode("register"); return; }
    beginVerification("register", { email, name: form.name.trim(), password: form.password });
  }

  function handleLogin(emailValue, password, remember) {
    const email = emailValue.trim().toLowerCase();
    const user = readUsers()[email];
    if (!user || user.password !== password) { setAuthMessage("Email or password is incorrect."); setAuthMode("login"); return; }
    beginVerification("login", user, remember);
  }

  function verifyOtp(value) {
    if (!pendingVerification) return { ok: false, message: "Start the verification flow again." };
    if (Date.now() >= pendingVerification.expiresAt) return { ok: false, message: "This OTP has expired. Request a new OTP." };
    if (pendingVerification.attempts >= 5) return { ok: false, message: "Five attempts used. Request a new OTP." };
    if (value !== pendingVerification.otp) {
      const attempts = pendingVerification.attempts + 1;
      setPendingVerification((previous) => ({ ...previous, attempts }));
      try { window.sessionStorage.setItem(OTP_KEY, JSON.stringify({ email: pendingVerification.email, type: pendingVerification.type, otp: pendingVerification.otp, expiresAt: pendingVerification.expiresAt, attempts })); } catch { /* no-op */ }
      return { ok: false, message: attempts >= 5 ? "Five attempts used. Request a new OTP." : "Incorrect OTP. Try again." };
    }
    const user = pendingVerification.user;
    if (pendingVerification.type === "register") {
      const users = readUsers();
      users[user.email] = { email: user.email, name: user.name, password: user.password };
      window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
      window.localStorage.setItem(userDataKey(user.email), JSON.stringify({ name: user.name, analyzed: false, job: "Software Engineer" }));
    }
    saveSession(user, pendingVerification.remember);
    setPendingVerification(null);
    try { window.sessionStorage.removeItem(OTP_KEY); } catch { /* no-op */ }
    return { ok: true };
  }

  function resendOtp() {
    if (!pendingVerification) return;
    setPendingVerification(createOtp(pendingVerification.email, pendingVerification.type, pendingVerification.user, pendingVerification.remember));
    setAuthMessage("A new demo OTP has been generated.");
  }

  function handleReset(emailValue, password) {
    const email = emailValue.trim().toLowerCase();
    const users = readUsers();
    if (!users[email]) { setAuthMessage("No local account was found for that email."); setAuthMode("reset"); return; }
    users[email] = { ...users[email], password };
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
    setAuthMessage("Password updated. You can log in now.");
    setAuthMode("login");
  }

  function logout() { window.localStorage.removeItem(SESSION_KEY); window.sessionStorage.removeItem(SESSION_KEY); setSession(null); setAuthMode("login"); setAuthMessage("You have been logged out."); }

  if (!session) return <AuthShell mode={authMode} onModeChange={(mode) => { setAuthMessage(""); setAuthMode(mode); }} onLogin={handleLogin} onRegister={handleRegister} onReset={handleReset} onVerifyOtp={verifyOtp} onResendOtp={resendOtp} onChangeEmail={() => { setPendingVerification(null); setAuthMessage(""); setAuthMode("login"); }} pendingVerification={pendingVerification} message={authMessage} />;
  return <WorkspaceApp key={session.email} currentUser={session} initialUserData={readUserData(session.email)} onLogout={logout} />;
}

export default App;