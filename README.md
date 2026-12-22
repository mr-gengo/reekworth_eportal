# REEKWEORTH Exam Portal

Vercel + Turso exam portal. Includes 25 Computer Studies MCQs, a 60-second default, one attempt per email per exam, automatic MCQ marking and manual structured marking.

## Setup
1. Create a Turso database and obtain its URL and auth token.
2. Copy .env.example to .env.local and fill in TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, ADMIN_PASSWORD and SESSION_SECRET (at least 32 random characters). Never commit .env.local.
3. Install Node.js 20 or newer, then run npm install and npx vercel dev. Open the local URL shown.
4. For deployment, import the repository into Vercel as an Other framework project. Set the four environment variables in Project Settings. Deploy. Tables and starter exam are created on first API use.
5. Teacher signs in at /admin.html to create exams. Results and structured marking are at /results.html.

Email is self-declared and is not verified. One attempt is enforced per email per exam. A learner can use another email. Add school identity verification for high-stakes use. Keep secrets private and use a separate database for previews. The timer and answer deadline are enforced by the server. Answers must reach the server before the deadline.

