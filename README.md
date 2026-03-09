## Live Demo

[View the app on Vercel](https://ai-code-explainer-sand.vercel.app)

# AI Code Explainer

AI Code Explainer is a small web project that explains pieces of code in different modes depending on the developer's needs.

The goal of the project is to simulate the behavior of an AI assistant capable of analyzing code and returning explanations in different contexts such as learning, debugging, or refactoring.

At the moment the project uses a **Mock AI system** instead of a real AI API.  
This allows the application to keep working while the real AI integration is being developed and debugged.

---

# Project Purpose

This project was built as a learning exercise to practice:

- Frontend state management with JavaScript
- Streaming responses from an API
- Request cancellation with AbortController
- Building API routes
- Simulating AI responses with a mock system
- Creating a simple full-stack application

---

# Features

The application can explain code using different explanation modes.

### Explanation Modes

**Beginner Mode**

Explains the code step by step in simple terms for someone learning programming.

**Senior Mode**

Analyzes the code from a more advanced perspective, discussing topics such as:

- architecture
- maintainability
- code quality
- trade-offs

**Debug Mode**

Focuses on identifying possible issues in the code such as:

- bugs
- edge cases
- unsafe patterns

**Refactor Mode**

Suggests improvements to make the code:

- cleaner
- easier to maintain
- more modern

---

# Why Mock AI is being used

The project includes an integration with OpenAI, but currently the real AI integration is **disabled**.

Reason:

During development the OpenAI integration produced errors and requires a paid API key.

To continue building and testing the application without depending on external services, a **Mock AI system** was implemented.

This mock system:

- simulates AI responses
- streams text progressively
- allows the UI and API behavior to be tested

The mock mode can be enabled using an environment variable.

---

# Tech Stack

Frontend:
- JavaScript
- HTML
- CSS

Backend:
- Vercel API Routes
- Node.js

Other:
- Streaming responses
- AbortController for request cancellation
- Mock AI response generator

---

---

# How the application works

1. The user writes code in the input area.
2. The user selects the explanation mode.
3. The frontend sends the code to `/api/explain`.
4. The API generates a response using the **mock AI system**.
5. The response is streamed word by word to simulate AI output.
6. The user can cancel the request using the Stop button.

---

# Running the project locally

Install dependencies:
npm istall

Run the development server:
npm run dev

Opne the aplication in ypur browser:
http://localhost:3000

---

# Environment Variables

Create a `.env.local` file if you want to experiment with environment variables.

Example:
USE_MOCK_AI=true
OPENAI_API_KEY=your_key_here

Important:

`.env` files should **never be committed to GitHub**.

---

# Future Improvements

Planned improvements include:

- Fixing the OpenAI integration
- Improving UI feedback during streaming
- Adding syntax highlighting
- Supporting more programming languages
- Improving error handling
- Adding pagination for long explanations

---

# Learning Goals

This project focuses on practicing real development concepts such as:

- asynchronous programming
- API streaming
- request lifecycle management
- frontend and backend interaction
- project structuring

---

# License

This project is for educational purposes.