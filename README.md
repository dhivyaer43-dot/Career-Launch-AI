# CareerLaunch AI

A free placement-preparation platform for any job. Paste any job or internship post and the app prepares you for that exact job: resume check and tailoring, a full course in your language, practice for your profession, aptitude and communication, and a voice mock interview.

Individual project by Dhivyabharathi A (723724243043), B.Tech AI&DS, VSB College of Engineering Technical Campus. Guide: Ms. Yogapriya G.

## Run it (Windows)
1. Install Node.js LTS from https://nodejs.org (check with `node -v`).
2. Get a free Gemini API key at https://aistudio.google.com/apikey.
3. Copy `.env.example` to `.env` and paste the key after `GEMINI_API_KEY=`.
4. Double-click `run.bat`. The browser opens at http://localhost:3000. Register with any email and a password of 6 or more characters.
No Node.js? Open `public/index.html` directly in Chrome or Edge. It asks for the Gemini key in a box.

## Practice for every kind of job
The Practice tab has five labs. The recommended one for the pasted job is marked with a star, and every lab is open to everyone.
| Lab | For |
|---|---|
| Practice studio | Any job or subject. Each set has scenario questions (with code, logs and data inside the question), calculation problems whose answers are computed by the app and checked with a worked solution, and written tasks scored against a rubric. Subjects: programming (Python, Java, C++, C, JavaScript, HTML and CSS, React, Node.js, REST API, Git and GitHub, algorithms), cloud and DevOps (AWS, Azure, Docker, Kubernetes), data and AI (Excel, Power BI, statistics, machine learning, prompt engineering), cyber security (logs, incident response, ethical hacking), design and media (Figma, Canva, Photoshop, video editing), marketing (SEO, Google Ads, analytics), business and finance (accounting, GST, sales, HR, project management), core engineering (mechanical, electrical, civil, electronics). Sets never run out. |
| Code arena | JavaScript problems with test cases, plus problems created for the pasted job |
| SQL lab | 32 problems on a real SQLite database running in the browser |
| MongoDB lab | 19 problems with real shell queries |
| Projects and tools | A real use case with steps in the right tool (Figma, VS Code, Google Sheets) and an AI review of your submission |

## Other features
- Login page (server: JWT and bcrypt), 153 roles in 14 fields, 16 popular companies, any role or company can be typed, or paste any job post.
- Resume: upload PDF or Word, match score, job keyword checklist, strongly tailored resume, ATS course.
- Learn: full course builder for any topic, day-wise plan up to 30 days, long lessons with real-world examples, practice sums and a diagram, in English, Tamil, Hindi, Kannada or Malayalam, with Read aloud and "I did not understand" by typing or speaking.
- Skills lab: aptitude (14 topics) and communication (grammar, vocabulary, speaking, email, group discussion).
- Interview: 5 to 20 voice questions, with what was wrong, why it matters, how to avoid it and a model answer. Daily streak.
- Jobs: opens LinkedIn, Naukri, Indeed, Internshala, Google Jobs and company careers with your role filled in.
- Score: Resume 25 + Quiz 25 + Coding 15 + Interview 35 = 100, saved per user.

## Where the code is
- `server.js`: Express API, JWT login, Multer resume upload, AI proxy, saved results.
- `public/index.html`: the whole interface. Key functions: `anTarget()`, `anResume()`, `genLesson()`, `mkCourse()`, `studio()`, `calc()` (safe calculator that verifies numeric answers), `runSql()`, `mongoRun()` (a small MongoDB query engine written for this project), `runT()` (code arena), `subIv()`, `t5core()`.

## Honest status
- Calculation answers are computed by the app from an expression and checked, so they do not depend on the AI being right. Scenario and written-task content is written by the AI and can contain mistakes.
- Code in Python, Java and C++ is practised by reading code, predicting output and finding bugs. Running that code needs an execution service such as Judge0, which is the next phase. The code arena runs JavaScript.
- Figma cannot open inside the app. The app links to it and reviews your uploaded screenshot.
- Users are stored in a JSON file for the demo. The next step is MongoDB.
- The app improves preparation. It cannot guarantee a job.
