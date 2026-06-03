# 🚀 CareBot AI – Production Deployment Guide

This guide details the step-by-step procedures required to deploy **CareBot AI** to a production environment. 

---

## 💾 Phase 1: Database Setup (MongoDB Atlas)

MongoDB Atlas is the designated cloud database provider for the production environment.

### 1. Create a Free Cluster
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Click **Create** to initialize a new database.
3. Select the **M0 (Shared/Free)** tier.
4. Choose your preferred cloud provider (e.g. AWS or Google Cloud) and select a region close to your target users (e.g. `us-east-1` or `ap-south-1`).
5. Click **Create Deployment**.

### 2. Configure Database Security Credentials
1. Under **Database Access**:
   * Click **Add New Database User**.
   * Choose **Password** as the authentication method.
   * Provide a secure username (e.g., `carebot-db-user`) and generate a strong password.
   * Under **Database User Privileges**, select **Read and write to any database**.
   * Click **Add User**.

### 3. Configure Network Access Whitelisting
1. Under **Network Access**:
   * Click **Add IP Address**.
   * Because hosting platforms like Render deploy services across dynamic cloud IP pools, click **Allow Access from Anywhere** (adds IP range `0.0.0.0/0`).
   * *Security Best Practice*: In dedicated enterprise environments, you can replace this with Render's specific static egress IP list.
   * Click **Confirm**.

### 4. Extract connection connection URI
1. Return to the **Database / Clusters** tab.
2. Click **Connect** on your active cluster.
3. Select **Drivers** (Node.js).
4. Copy the connection string. It will look like this:
   ```text
   mongodb+srv://carebot-db-user:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with the database user password you configured in Step 2. Keep this connection string ready for Phase 2.

---

## 🖥️ Phase 2: Backend Hosting (Render)

Render is the designated hosting provider for the Express Node.js REST API.

### 1. Create a new Render Web Service
1. Log in to [Render](https://render.com/).
2. Click **New** in the top navigation panel and select **Web Service**.
3. Link your GitHub repository.
4. Provide the following Web Service settings:
   * **Name**: `carebot-ai-api` (or any custom identifier)
   * **Region**: Select the region matching your MongoDB Atlas database cluster.
   * **Language**: `Node`
   * **Branch**: `main` (or your active release branch)
   * **Root Directory**: `server` ⬅️ *CRITICAL: Set this to the server subdirectory!*
   * **Build Command**: `npm install`
   * **Start Command**: `npm start` (This will execute `node server.js` based on our updated configuration!)
   * **Instance Type**: Select **Free** (or any premium service scale as desired).

### 2. Configure Production Environment Variables
1. Scroll to the **Environment Variables** section on your Render web service panel.
2. Click **Add Environment Variable** and enter the following keys and values:

| Key | Suggested Production Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enables production logger sanitization and header security behaviors. |
| `PORT` | `10000` | The port Render expects (handled automatically, but recommended to specify). |
| `MONGODB_URI` | `mongodb+srv://...` | The MongoDB Atlas connection string extracted in Phase 1. |
| `JWT_SECRET` | *(Generate a cryptographically strong random string)* | Secret key to sign authorization session tokens. |
| `JWT_REFRESH_SECRET` | *(Generate a second cryptographically strong random string)* | Secret key to sign rotating session refresh tokens. |
| `JWT_EXPIRE` | `15m` | Token expiry threshold (15 minutes). |
| `JWT_REFRESH_EXPIRE` | `7d` | Refresh token expiry threshold (7 days). |
| `CLIENT_URL` | `https://carebot-ai.vercel.app` | *IMPORTANT: The hosted Vercel Client URL. Maps CORS routes strictly!* |
| `OPENAI_API_KEY` | `sk-proj-...` | Your active OpenAI Developer Key. Required for production RAG and AI chat completions. |

3. Click **Create Web Service**. Render will now fetch, build, and deploy your API server! Once successful, note the API URL (e.g. `https://carebot-ai-api.onrender.com`).

---

## 🎨 Phase 3: Frontend Hosting (Vercel)

Vercel is the designated hosting provider for the React single-page client.

### 1. Create a new Vercel Project
1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New** and select **Project**.
3. Import your GitHub repository.
4. Configure the following project parameters:
   * **Project Name**: `carebot-ai`
   * **Framework Preset**: `Vite` (automatically detected)
   * **Root Directory**: `client` ⬅️ *CRITICAL: Set this to the client subdirectory!*
   * **Build Command**: `npm run build` (or `vite build`)
   * **Output Directory**: `dist`
   * **Install Command**: `npm install`

### 2. Inject Client Environment Variables
1. Under the **Environment Variables** accordion, add the following target configuration:

| Key | Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `https://carebot-ai-api.onrender.com` | The exact hosted URL of your Render Backend API from Phase 2. |

2. Click **Deploy**. Vercel will pull your client assets, compile, optimize CSS using PostCSS/Tailwind v4, and serve the application!

### 3. Verification of Deep Routing
*   Because we have embedded `vercel.json` within our client directory, Vercel will dynamically catch any deep-linked routing refresh requests (e.g. navigating to `https://your-app.vercel.app/chat` and pressing refresh) and redirect requests to `/index.html` to avoid 404 responses.

---

## 🚀 Phase 4: Seeding and Bootstrapping Data

To seed your production database with sample accounts, order records, and initial knowledge base guidelines out-of-the-box:

1. **Bootstrap Script execution**:
   * Use an API Client (e.g. Postman) or a server CLI utility to populate initial records using the data contained inside `SAMPLE_DATA.json`.
   * **Step 1**: Register the first Admin User using `/api/auth/register` (e.g., email `admin@carebot.ai`).
   * **Step 2**: Acquire the Admin JWT token.
   * **Step 3**: Use the vector document upload API (`POST /api/kb/upload`) to upload the pre-configured FAQ articles inside `SAMPLE_DATA.json` into the M0 vector database.
   * **Step 4**: Create seed orders via the admin console or `/api/orders` to verify tracking timelines.
