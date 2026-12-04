<div align="center">

# Resumind

### AI-powered resume feedback for your next opportunity

Upload a resume, compare it with a target role, and get actionable feedback on ATS readiness, content, structure, tone, and skills.

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Router](https://img.shields.io/badge/React_Router-8-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Puter](https://img.shields.io/badge/AI%20%26%20Storage-Puter-6941C6)](https://puter.com/)
[![PDF.js](https://img.shields.io/badge/PDF-PDF.js-F40F02?logo=adobeacrobatreader&logoColor=white)](https://mozilla.github.io/pdf.js/)

<br />

<img src="./public/images/resume-scan-2.gif" alt="Resume scanning animation" width="360" />

</div>

---

## Contents

- [What Resumind does](#what-resumind-does)
- [Features](#features)
- [How it works](#how-it-works)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Using the application](#using-the-application)
- [Routes](#routes)
- [Data and privacy](#data-and-privacy)
- [Project structure](#project-structure)
- [Available commands](#available-commands)
- [Troubleshooting](#troubleshooting)

## What Resumind does

Resumind is a browser-based resume analyzer. Sign in with Puter, upload a PDF resume, and optionally provide a company, job title, and job description. The application asks an AI model to assess the resume and saves the analysis so you can revisit it from your dashboard.

The review includes an overall score, an ATS score with suggestions, and detailed feedback for **tone & style**, **content**, **structure**, and **skills**. It is intended to help improve a resume; its scores are suggestions, not a guarantee of an interview or a specific ATS outcome.

## Features

| Area | What you can do |
| --- | --- |
| Resume analysis | Upload a PDF up to **20 MB** and request AI-generated feedback. |
| Role context | Add a company, job title, and job description to contextualize the review. |
| ATS feedback | View an ATS-oriented score and improvement tips. |
| Category review | Review scores and detailed tips for tone & style, content, structure, and skills. |
| Resume library | Return to previously analyzed resumes from the dashboard. |
| Resume preview | View the uploaded document alongside its feedback. |
| Account and storage | Sign in with Puter; resumes and analysis are stored using Puter services. |

## How it works

1. **Sign in:** Puter.js provides the account sign-in flow.
2. **Upload:** The selected PDF is uploaded to the signed-in user's Puter filesystem.
3. **Prepare a preview:** PDF.js renders the first page of the PDF as an image, which is also uploaded to Puter.
4. **Analyze:** Resumind sends the uploaded PDF and the job title/description prompt to Puter's AI service. The current feedback integration requests the `claude-sonnet-4-6` model and expects structured JSON feedback.
5. **Save and review:** Resumind saves the resume metadata and returned feedback in Puter key-value storage, then opens a review page for that resume.

## Technology

| Technology | Role in the application |
| --- | --- |
| React 19 + TypeScript | User interface and type-checked application code |
| React Router 8 | Client-side routes and application build |
| Vite 8 | Development server and bundler |
| Tailwind CSS 4 | Utility-first styling |
| Puter.js | Authentication, user filesystem, key-value storage, and AI requests |
| PDF.js | Renders the first page of an uploaded PDF for previews |
| React Dropzone | PDF drag-and-drop upload interface |
| Zustand | Client-side Puter and authentication state |

The app loads the Puter JavaScript SDK from `https://js.puter.com/v2/`. It does not define an application-specific API server or require a project `.env` file for the current Puter-based workflow.

## Getting started

### Prerequisites

- Node.js **20.19+** or **22.12+** (Vite 8 requirement)
- npm
- A Puter account
- An internet connection and a modern browser

### Install and run locally

```bash
# Clone the repository
git clone https://github.com/Cheeku-nsk/resume-analyzer.git
cd resume-analyzer

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL printed by Vite (by default, `http://localhost:5173`). Sign in with Puter to use the dashboard, upload resumes, and view saved analyses.

No API key or `.env` file is currently required by the application. Puter.js is loaded in the browser, and the user signs in through Puter.

## Using the application

1. Open the app and sign in with Puter.
2. Choose **Upload Resume**.
3. Optionally enter the company, job title, and job description.
4. Select or drop a PDF (maximum **20 MB**).
5. Choose **Analyze Resume** and wait for processing to finish.
6. Review the overall and ATS scores, category feedback, and resume preview.
7. Return to the home page to open saved reviews.

The job context fields are optional in the current form. Providing a job title and description gives the AI additional context for its recommendations.

## Routes

| Path | Page | Purpose |
| --- | --- | --- |
| `/` | Dashboard | Lists saved resume analyses; requires sign-in. |
| `/auth` | Authentication | Signs in with Puter and returns to the requested page. |
| `/upload` | Upload | Collects job context and a PDF, then starts analysis. |
| `/resume/:id` | Resume review | Displays the resume preview, scores, and feedback for an analysis. |
| `/wipe` | Data maintenance | Destructive maintenance page; see the warning below before using it. |

## Data and privacy

Resumes can contain sensitive personal information. Before using Resumind, review Puter's current privacy, storage, and AI-service terms and only upload documents you are comfortable processing through those services.

- The original PDF and a PNG preview of its first page are uploaded to the signed-in user's Puter filesystem.
- Resume metadata, job context, and AI feedback are saved in Puter key-value storage under a `resume:<id>` key.
- The resume and job context are sent to Puter's AI service for analysis.
- This project does not provide a separate application database or server-side account system.
- Data remains in Puter storage unless it is deleted through Puter or by application functionality.

> [!CAUTION]
> The `/wipe` route is destructive. Its current implementation deletes files returned from the Puter filesystem root and flushes the user's entire Puter key-value store; it is **not limited to Resumind records**. Do not use it with a Puter account containing files or key-value data you need to keep. Prefer a dedicated test account when exploring this route.

## Project structure

```text
.
├── app/
│   ├── components/       # Upload, dashboard, score, and review UI
│   ├── lib/              # Puter integration, PDF conversion, and utilities
│   ├── routes/           # Home, authentication, upload, review, and wipe pages
│   ├── app.css           # Tailwind theme and application styles
│   ├── root.tsx          # App shell and Puter.js SDK script
│   └── routes.ts         # Route declarations
├── constants/
│   └── index.ts          # AI feedback instructions and response shape
├── public/
│   ├── icons/            # UI icons
│   └── images/           # Illustrations and loading animations
├── types/                # Shared application and Puter types
├── package.json
└── vite.config.ts
```

## Available commands

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies. |
| `npm run dev` | Start the local development server with hot reload. |
| `npm run typecheck` | Generate React Router types and run the TypeScript compiler. |
| `npm run build` | Create the production build. |
| `npm start` | Serve the generated build. Run `npm run build` first. |

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Puter sign-in or storage is unavailable | Check your internet connection, confirm the Puter.js script can load, and try signing in again. |
| Upload is rejected | Confirm the file is a PDF and is no larger than 20 MB. |
| Analysis fails or takes a long time | Keep the page open while processing; check that Puter services are reachable and try again. |
| A saved resume is missing | Confirm you are signed in to the same Puter account used to upload it. |
| Development server does not start | Use a supported Node.js version, then run `npm install` and retry `npm run dev`. |

---

<div align="center">

Built with React, TypeScript, and Puter.js.

</div>
