# Workday Copilot

Build a modern, responsive SaaS web application called AI Workplace Productivity Assistant.

Purpose: Help professionals save time by summarising meetings, researching information and completing workplace tasks through an AI-style assistant.

Design

Create a clean, premium, professional dashboard.

Use a left sidebar with navigation: Dashboard, Meeting Summarizer, Research Assistant, AI Chat and Settings.

Use a primary indigo blue (#3157C8), teal accent (#16A6A0), white cards, soft grey backgrounds and dark charcoal text.

Use green, amber and red for semantic status indicators.

Include modern typography, subtle shadows, rounded cards, intuitive icons and generous spacing.

Ensure mobile, tablet and desktop responsiveness.

Core features

1. Dashboard

Welcome message and productivity overview.

Quick-access cards for all three AI tools.

Recent activities and recently generated outputs.

Attractive empty states for new users.

2. Meeting Notes Summarizer

Large text input for pasting meeting transcripts or notes.

Structured output containing:

Executive summary

Key discussion points

Decisions made

Action items with responsible persons

Deadlines and follow-up tasks.

Allow users to edit, copy and save summaries.

3. AI Research Assistant

Accept research topics, pasted articles or website URLs.

Generate structured research outputs containing:

Overview and key findings

Important insights

Opportunities or challenges

Practical recommendations

Conclusion.

Include editable and copyable results.

Clearly indicate when URL content cannot actually be retrieved.

4. AI Workplace Chatbot

Modern conversational interface.

Support workplace questions, professional writing, brainstorming, planning and problem-solving.

Provide contextual, specific responses rather than generic placeholder messages.

Include suggested prompt examples and conversation history.

Allow users to copy responses and start new conversations.

Functionality and technical requirements

Frontend only. No backend, database, authentication or external API dependencies.

Use React, TypeScript and Tailwind CSS.

Use browser localStorage to retain user-generated content and preferences.

All navigation, text inputs, buttons, editing, copying, saving and deleting must work.

Implement contextual client-side demo response generation for each AI tool. Do not pretend that simulated responses are genuine AI-generated results.

Keep the architecture modular and ready for future AI API integration.

Include loading indicators and helpful validation messages.

Responsible AI

Display a visible disclaimer: "AI-generated content may contain inaccuracies. Always verify important information before making professional decisions. Do not submit confidential or sensitive workplace information."

Important: Prioritise a complete, polished and functional application over unnecessary complexity. Do not add features outside this scope. Build the entire application, not just a landing page.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/74e68c89-2586-40cf-ad02-8de5cc8f9afd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
