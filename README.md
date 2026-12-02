# AI Workplace Productivity Assistant

## 1. Project Overview

The **AI Workplace Productivity Assistant** is a modern, responsive web application designed to improve workplace productivity by simplifying everyday professional tasks.

The application provides users with an intuitive platform to summarise meeting notes, conduct research, and interact with an AI-style workplace chatbot.

The goal is to demonstrate how AI-powered productivity tools can help professionals save time, organise information, and make informed workplace decisions.

This project is developed as a frontend-only application, without a backend or external AI API integration.

## 2. Features Implemented

### Dashboard
- Modern SaaS-style dashboard.
- Sidebar navigation.
- Quick access to productivity tools.
- Recent activities and saved outputs.
- Responsive layout for different screen sizes.

### Meeting Notes Summarizer
- Input field for meeting notes and transcripts.
- Structured meeting summaries.
- Extraction of key discussion points and decisions.
- Identification of action items and deadlines.
- Editable, copyable and savable outputs.

### AI Research Assistant
- Research topic and article input.
- Website URL input.
- Structured research summaries.
- Key findings and insights.
- Opportunities, challenges and recommendations.
- Editable and copyable research outputs.

### AI Workplace Chatbot
- Interactive chat interface.
- Workplace-related questions and assistance.
- Support for professional writing, brainstorming and planning.
- Suggested prompts.
- Conversation history.
- Copyable responses.

### Additional Features
- Responsive design.
- Local browser storage using localStorage.
- Editable AI-generated demo outputs.
- Loading indicators and input validation.
- Responsible AI disclaimer.

**Note:** AI responses currently use client-side demonstration logic. Genuine AI-generated responses require future integration with an AI model/API.

## 3. Technologies and Tools Used

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive design |
| HTML5 | Application structure |
| CSS3 | Visual presentation |
| localStorage | Local data persistence |
| Lovable | AI-assisted application development |
| GitHub | Version control and project hosting |

## 4. Installation and Setup Instructions

### Prerequisites

Ensure you have the following installed:
- Node.js (LTS version recommended).
- npm.
- Git.
- A code editor such as Visual Studio Code.

### Step 1: Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/ai-workplace-productivity-assistant.git
```

### Step 2: Navigate to the project directory

```bash
cd ai-workplace-productivity-assistant
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Open the local development URL displayed in your terminal, usually:

```text
http://localhost:5173
```

The application should now be running locally.

## 5. Project Structure

A typical project structure:

```text
ai-workplace-productivity-assistant/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   ├── App.tsx
│   └── main.tsx
│
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

*Note: The actual project structure may differ depending on the generated Lovable configuration.*

## 6. Responsible AI Disclaimer

AI-generated content may contain inaccuracies. Users should verify important information before making professional decisions.

Users should avoid submitting confidential or sensitive workplace information.

The current application uses demonstration logic and should not be considered a substitute for verified AI-generated research or professional advice.

## 7. Future Improvements

Potential future enhancements include:

- Integration with OpenAI or another AI language model.
- Real-time AI-generated meeting summaries.
- Automated website and article research.
- User authentication and cloud storage.
- Exporting summaries and research reports to PDF.
- Collaboration and document-sharing functionality.

## 8. Team Members

**Developer:** [Rebaone Chai]

*This project was developed as an individual project.*

## 9. Licence

This project is intended for educational and demonstration purposes.

A formal open-source licence can be added if the project is made available for public reuse.
