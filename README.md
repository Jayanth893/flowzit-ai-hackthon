# 🤖 CareBot AI – Intelligent Customer Care Assistant

CareBot AI is a state-of-the-art, full-stack monorepo web application designed to deliver an extraordinary, premium cognitive customer support experience. Featuring a stunning glassmorphic layout with responsive light and dark themes, CareBot AI synthesizes standard support functions with deep AI automation—integrating real-time RAG (Retrieval-Augmented Generation), cognitive sentiment monitoring, tri-language voice communications, and full agent/admin management dashboards.

---

## ✨ Features & Architecture

### 1. 💬 Real-Time Customer Chat Interface
*   **ChatGPT-Style Visual Layout**: Premium visual design with glassmorphic cards, smooth transitions, real-time typing indicators, auto-scroll, message timestamps, and contextual suggested questions.
*   **Interactive Voice Channel**: Speaks and listens using native browser speech recognizers and synthesizers, allowing hands-free support.
*   **Multi-Language Voice Support**: Seamlessly toggles voice input and text-to-speech output between English (`en-US`), Hindi (`hi-IN`), and Telugu (`te-IN`).

### 2. 📚 RAG Knowledge Base System
*   **Vector Search Pipeline**: Converts user questions to embeddings and matches them against pre-indexed knowledge base articles to inject local policies (refunds, deliveries, complaints) into the LLM context.
*   **Multiple Document Format Ingest**: Supports uploading `.txt` files, raw text, and structured FAQ list `.json` files. Resiliently handles binary-encoded formats like `.pdf` and `.docx`.
*   **Citation & Sources**: Displays corresponding knowledge article sources/citations on every answered chat message so customers see exactly where the information originated.

### 3. 🚨 Cognitive AI Sentiment Analysis Engine
*   **Customer Frustration & Urgency Guard**: Automatically parses incoming message content using a lexical-cognitive sentiment evaluator.
*   **Sentiment Metrics**: Reports sentiment categories (Positive, Neutral, Negative, Highly Negative) and confidence scores on every message.
*   **Automated Escalation Protocol**: If **Highly Negative** sentiment (frustration, extreme anger, or payment/delivery failure threats) is caught:
    *   Instantly logs an automated ticket.
    *   Escales priority to **High Priority**.
    *   Auto-assigns the ticket to an active Support Agent.
    *   Instructs CareBot to offer an empathetic, reassuring formal complaint dispatch notification.

### 4. 🎫 Full-Featured Support Ticket & Complaint System
*   **Complaints Intake Drawer**: Enables users to submit tickets, choose specific complaint categories, and upload screenshots (rendered in a beautiful grid of thumbnail previews).
*   **Support Life Cycle Management**: Status maps cleanly across `Open` ➡️ `Assigned` ➡️ `In Progress` ➡️ `Resolved` ➡️ `Closed` with standard Role-Based Access Control (RBAC).
*   **Conversational Ticket Channels**: Customers and assigned agents can communicate directly in a dedicated chat thread within each ticket.

### 5. 📦 Real-Time Order Tracking System
*   **Dynamic Logistics Lookup**: Enter any Order ID and Email address to trace delivery status.
*   **Interactive Logistics Timeline**: Renders progress across stages: `Processing` ➡️ `Packed` ➡️ `Shipped` ➡️ `Out For Delivery` ➡️ `Delivered` with check-in locations and event timestamps.

### 6. 📊 Dual Operator Control Centers
*   **Support Agent Dashboard**: Claim unassigned tickets with a single click, view pending/active tickets, monitor resolution statuses, read customer metadata, and launch conversational replies inside ticket threads.
*   **Executive Admin Command Dashboard**: Inspect overall executive stats (Active Tickets, Total Customers, AI Resolution Rates, and Customer Satisfaction Scores), review live sentiment logs, add/manage vector documents, edit user accounts, and update role clearance levels.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, HTML5 Web Speech APIs, Lucide Icons, React Router 7 |
| **Backend** | Node.js, Express 5, Multer (Memory buffers), JWT (Session & Rotation refresh tokens) |
| **Database** | MongoDB (Mongoose Schema modeling) |
| **Security** | Helmet (Secure HTTP Headers), Express-Rate-Limit (DOS defense), CORS protection |
| **AI / RAG** | OpenAI Embeddings (`text-embedding-3-small`), OpenAI Chat Completion (`gpt-4o-mini`), Dot-Product Cosine Similarity |

---

## 📂 Project Directory Structure

```filepath
carebot-ai/
├── client/                      # React SPA Frontend
│   ├── public/                  # Public static assets
│   ├── src/
│   │   ├── assets/              # App images and CSS assets
│   │   ├── components/          # Reusable glassmorphic buttons, forms, cards
│   │   ├── context/             # Authentication & session global states
│   │   ├── pages/               # Dashboard, AIChat, complaints, orders
│   │   └── index.css            # Base Tailwind v4 configuration
│   ├── package.json
│   ├── vercel.json              # Vercel SPA routing redirects
│   └── vite.config.js
├── server/                      # Express REST API Backend
│   ├── config/                  # DB connection and system config
│   ├── middleware/              # JWT verification and RBAC guards
│   ├── models/                  # Order, Ticket, User, KnowledgeDoc Mongoose Schemas
│   ├── routes/                  # API endpoints for AI, KB, Auth, Tickets, Orders
│   ├── services/                # OpenAI core, RAG document, vector, and sentiment evaluation
│   ├── server.js                # Core API Server entry point
│   ├── package.json             # NPM dependencies & production scripts
│   └── .env                     # Local environment parameters
```

---

## 🚀 Quick Local Setup Guide

Follow these quick commands to spin up CareBot AI on your machine:

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas cloud URI)
- [OpenAI API Key](https://platform.openai.com/) (optional; fallback offline lexical engine is active if not supplied)

### 1. Initialize the Backend Database and Server
```bash
# Navigate to server subfolder
cd server

# Install backend dependencies
npm install

# Build local .env file (configure variables)
# Copy example configurations:
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/carebot-ai
# JWT_SECRET=super_secret_carebot_encryption_key_2026_jwt_access
# JWT_REFRESH_SECRET=super_secret_carebot_encryption_key_2026_jwt_refresh
# JWT_EXPIRE=15m
# JWT_REFRESH_EXPIRE=7d

# Launch Express server in dev mode
npm run dev
```

### 2. Initialize the Client Server
```bash
# Navigate to client subfolder
cd ../client

# Install frontend dependencies
npm install

# Boot Vite local host server
npm run dev
```
Open your browser and navigate to `http://localhost:5173` to explore the premium CareBot AI interface!

---

## 🔒 Production Readiness Features

CareBot AI is pre-configured with the following production-grade integrations:
*   **Security Headers**: Integrated `helmet` to lock security headers and shield against Clickjacking, XSS, and MIME-sniffing.
*   **Brute-Force & DOS Guard**: Applied windowed IP limiters (`express-rate-limit`) protecting login/register APIs (max 20 per 15 mins) and global APIs (max 100 per 15 mins).
*   **Dynamic CORS Enforcement**: Restricts resource sharing exclusively to domain URLs matching the `CLIENT_URL` environment configuration, falling back safely to wildcard inputs only in development mode.
*   **Production Log Protection**: Sanitizes Express error handler layers—blocking client-facing stack traces in production mode while logging timestamps and clear ISO descriptors inside server console streams.
*   **Client Routing Rewrite**: Embedded `vercel.json` rewrite instructions to enable robust SPA routing refresh behaviors.
