# ReachInbox Assignment – Onebox Email Aggregator

This project is built as part of the **ReachInbox Associate Backend Engineer Assignment**.  
It implements a **feature-rich email onebox** system with IMAP synchronization, AI-powered categorization, Elasticsearch search, and Slack/webhook integration.  
The project includes both a **TypeScript Node.js backend** and a **React (Vite) frontend**.

---

## 🚀 Features Implemented

### 🖥️ Backend (Node.js + TypeScript)
1. **Real-Time IMAP Email Synchronization**
   - Connects to multiple IMAP accounts.
   - Fetches the last 30 days of emails.
   - Uses IMAP IDLE for real-time updates (no cron jobs).

2. **Searchable Email Storage (Elasticsearch)**
   - Stores email data in Elasticsearch (Docker container).
   - Supports filtering by folder & account.
   - Full-text search by subject, sender, or snippet.

3. **AI-Based Email Categorization**
   - Classifies emails as:
     - Interested
     - Meeting Booked
     - Not Interested
     - Spam
     - Out of Office
   - Uses the OpenAI API for classification.

4. **Slack & Webhook Integration**
   - Sends Slack notifications for new **Interested** emails.
   - Triggers a webhook for automation using [webhook.site](https://webhook.site).

---

### 💻 Frontend (React + Vite)
- Simple and clean UI for viewing synced emails.
- Filters emails by folder or account.
- Search bar powered by Elasticsearch.
- Displays AI categorization labels.
- Built with **React Router** for navigation.
- Styled with **custom CSS** (no Tailwind).

---

## 📁 Folder Structure

Reachbox-Ass/
│
├── backend/ # Backend codebase
│ ├── src/
│ │ ├── index.ts # App entry point
│ │ ├── routes/ # API routes
│ │ ├── controllers/ # Business logic
│ │ ├── services/ # IMAP, AI, Slack, Webhook, Elasticsearch
│ │ ├── models/ # Data models
│ │ └── utils/ # Helpers and configuration
│ ├── .env # Environment variables
│ ├── package.json
│ └── tsconfig.json
│
├── frontend/ # Frontend React app
│ ├── src/
│ │ ├── components/ # Reusable components (EmailCard, etc.)
│ │ ├── pages/ # Page components (Inbox, EmailDetails)
│ │ ├── types/ # TypeScript interfaces
│ │ ├── App.tsx
│ │ ├── main.tsx
│ │ ├── index.css
│ │ └── vite-env.d.ts
│ ├── package.json
│ ├── tsconfig.json
│ └── vite.config.ts
│
├── README.md
└── docker-compose.yml # (Optional) Elasticsearch container setup

yaml
Copy code

---

## ⚙️ Backend Setup Instructions

### 1. Navigate to backend
```bash
cd backend
2. Install dependencies
bash
Copy code
npm install
3. Set up environment variables
Create a .env file:

env
Copy code
PORT=5000
IMAP_USER_1=your_email@gmail.com
IMAP_PASS_1=your_app_password
IMAP_USER_2=your_other_email@gmail.com
IMAP_PASS_2=your_app_password
ELASTICSEARCH_URL=http://localhost:9200
OPENAI_API_KEY=your_openai_api_key
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/XXXX/YYYY/ZZZZ
WEBHOOK_URL=https://webhook.site/your-webhook-id
4. Run Elasticsearch using Docker
bash
Copy code
docker run -d --name elasticsearch \
  -p 9200:9200 \
  -e "discovery.type=single-node" \
  docker.elastic.co/elasticsearch/elasticsearch:8.10.0
5. Start backend server
bash
Copy code
npm run dev
The backend runs on http://localhost:5000

🌐 Frontend Setup Instructions
1. Navigate to frontend
bash
Copy code
cd frontend
2. Install dependencies
bash
Copy code
npm install
3. Start the frontend
bash
Copy code
npm run dev
The frontend runs on http://localhost:5173

🧠 AI Categorization
Uses OpenAI’s API (via openai npm package) to analyze the subject and body of each email
and classify it into one of the following categories:

Interested

Meeting Booked

Not Interested

Spam

Out of Office

📡 API Endpoints (Backend)
Method	Endpoint	Description
GET	/emails	Fetch all emails
GET	/emails/:id	Get email details
POST	/emails/search	Search emails using Elasticsearch
POST	/emails/categorize	Run AI categorization on email content
POST	/webhook/interested	Trigger external webhook

🧩 Tech Stack
Backend

Node.js (v22+)

TypeScript

Express.js

IMAPFlow

Elasticsearch (Docker)

OpenAI API

Slack Webhooks

Frontend

React (Vite)

React Router DOM

Axios

React Icons

Plain CSS (no Tailwind)

