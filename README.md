# HelpBot

HelpBot is a web-based IT helpdesk assistant built to answer **IT-related questions only**.

If a user goes off topic, it gently redirects them back to technical support 😄

## Live Demo

[https://chat.giftlabs.dev/](https://chat.giftlabs.dev/)

## Overview

I built this project to explore how a focused chat experience can support users with everyday technical issues.

Using **Azure AI Foundry** with a **direct model call** approach, I created an assistant that helps with:

- software troubleshooting
- connectivity problems
- account and access questions
- cybersecurity guidance
- general IT support workflows

The app is hosted on **Azure App Service** so it can be accessed on the web.

## What I Learned

One of the biggest lessons from this project was how much **prompting matters**.

The system prompt is what keeps HelpBot focused. If someone asks about something outside of IT, the assistant stays in scope and brings the conversation back to IT-related questions only.

## Tech Stack

- Node.js
- Express.js
- Azure AI Foundry
- Azure App Service
- HTML, CSS, JavaScript

## What's Next

Next steps for this project:

- move from a direct model call to a **single agent with tools**
- later explore **multi-agent orchestration** for more complex workflows

## Run Locally

1. Install dependencies:
   npm install

2. Set the required environment variables:
   - AZURE_OPENAI_ENDPOINT
   - AZURE_OPENAI_DEPLOYMENT
   - AZURE_OPENAI_KEY or AZURE_OPENAI_API_KEY

3. Start the app:
   npm start

4. Open your browser and go to:
   http://localhost:8080

## Notes

This project is intentionally scoped for **IT support only**.

That constraint is part of the design: staying focused makes the assistant more useful, more reliable, and easier to improve over time.
