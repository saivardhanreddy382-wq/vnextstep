import { useState } from "react";
import "./App.css";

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

function App() {
  const [name, setName] = useState("");
  const [degree, setDegree] = useState("");
  const [skills, setSkills] = useState("");
  const [job, setJob] = useState("Software Engineer");
  const [analyzed, setAnalyzed] = useState(false);

  const requiredSkills = jobs[job];

  const studentSkills = skills
    .split(",")
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean);

  const matchedSkills = requiredSkills.filter((skill) =>
    studentSkills.includes(skill.toLowerCase())
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !studentSkills.includes(skill.toLowerCase())
  );

  const score = Math.round(
    (matchedSkills.length / requiredSkills.length) * 100
  );

  function analyzeSkills() {
    setAnalyzed(true);
  }

  return (
    <div className="app">
      <header>
        <div className="logo">vNEXTSTEP 🚀</div>
        <p>Your path from student to first job</p>
      </header>

      <main>
        <section className="hero">
          <h1>Build your career with confidence.</h1>
          <p>
            Discover your skill gaps, improve your job readiness,
            and follow a personalized roadmap.
          </p>
        </section>

        <section className="card">
          <h2>Student Profile</h2>

          <label>Your Name</label>
          <input
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Degree / Branch</label>
          <input
            placeholder="B.Tech CSE"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
          />

          <label>Your Skills</label>
          <input
            placeholder="React, Python, SQL, Git"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
          />

          <label>Target Job</label>
          <select value={job} onChange={(e) => setJob(e.target.value)}>
            {Object.keys(jobs).map((jobName) => (
              <option key={jobName}>{jobName}</option>
            ))}
          </select>

          <button onClick={analyzeSkills}>
            Analyze My Skills →
          </button>
        </section>

        {analyzed && (
          <>
            <section className="card">
              <h2>Welcome, {name || "Student"}!</h2>
              <p>{degree || "Your academic profile"}</p>
              <p>Target role: {job}</p>

              <div className="score">
                <span>{score}</span>
                <small>/100</small>
              </div>

              <h3>Job Readiness Score</h3>
              <p>
                You match {matchedSkills.length} of{" "}
                {requiredSkills.length} required skills.
              </p>
            </section>

            <section className="card">
              <h2>Skill Gap Analysis</h2>

              <h3>✓ Matched Skills</h3>
              <div className="tags">
                {matchedSkills.map((skill) => (
                  <span className="tag matched" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>

              <h3>⚡ Skills to Improve</h3>
              <div className="tags">
                {missingSkills.map((skill) => (
                  <span className="tag missing" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </section>

           <section className="card">
  <h2>🎯 Your Personalized Roadmap</h2>

  <p>
    Your roadmap is based on the skills you need for your target job.
  </p>

  <div className="roadmap-container">
    {missingSkills.map((skill, index) => (
      <div className="roadmap-card" key={skill}>
        <div className="roadmap-number">
          {index + 1}
        </div>

        <div className="roadmap-content">
          <span className="roadmap-week">
            WEEK {index + 1}
          </span>

          <h3>Master {skill}</h3>

          <p>
            Learn the fundamentals of {skill} and practice
            using real-world examples.
          </p>

          <button
            onClick={() => alert(`Start learning ${skill}!`)}
          >
            Start Learning
          </button>
        </div>
      </div>
    ))}
  </div>

  <div className="interview-box">
    <h3>🎤 Mock Interview</h3>

    <p>
      Practice interview questions based on your target role.
    </p>

    <button
      onClick={() =>
        alert("Tell me about a project where you used React.")
      }
    >
      Start Mock Interview →
    </button>
  </div>
</section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;