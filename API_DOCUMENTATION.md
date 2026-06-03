# 📖 CareBot AI REST API Documentation

This API documentation serves as the comprehensive guide for developers working on or integration-testing the **CareBot AI** monorepo backend.

## 🛡️ Global Authentication & Access Headers
All authenticated API endpoints require the standard **JSON Web Token (JWT) Bearer Authorization header**:
```http
Authorization: Bearer <your_access_token>
```
Endpoints are guarded using three role access levels:
1. **Public**: Accessible without credentials.
2. **Private**: Requires a valid customer, support agent, or admin JWT session.
3. **RBAC Rules**: Restricted explicitly to `agent` or `admin` clearances.

---

## 🔑 Authentication Endpoints (`/api/auth`)

### 1. Register User Account
*   **Endpoint**: `POST /api/auth/register`
*   **Access**: Public
*   **Request Headers**: `Content-Type: application/json`
*   **Request Body**:
    ```json
    {
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "phoneNumber": "+1234567890",
      "password": "securepassword123",
      "confirmPassword": "securepassword123",
      "role": "customer"
    }
    ```
*   **Success Response** (201 Created):
    ```json
    {
      "success": true,
      "message": "Account registered successfully!",
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi...",
      "user": {
        "id": "60c72b2f9b1d8b2a5c8b4567",
        "name": "Alex Mercer",
        "email": "alex@example.com",
        "phoneNumber": "+1234567890",
        "role": "customer"
      }
    }
    ```

### 2. Login User Session
*   **Endpoint**: `POST /api/auth/login`
*   **Access**: Public
*   **Request Body**:
    ```json
    {
      "email": "alex@example.com",
      "password": "securepassword123"
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "Logged in successfully!",
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi...",
      "user": {
        "id": "60c72b2f9b1d8b2a5c8b4567",
        "name": "Alex Mercer",
        "email": "alex@example.com",
        "phoneNumber": "+1234567890",
        "role": "customer"
      }
    }
    ```

### 3. Rotate Refresh Session Token
*   **Endpoint**: `POST /api/auth/refresh`
*   **Access**: Public
*   **Request Body**:
    ```json
    {
      "refreshToken": "eyJhbGciOi..."
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "eyJhbGciOi..."
    }
    ```

### 4. Fetch Current User Profile
*   **Endpoint**: `GET /api/auth/me`
*   **Access**: Private (Customer, Agent, or Admin)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "user": {
        "id": "60c72b2f9b1d8b2a5c8b4567",
        "name": "Alex Mercer",
        "email": "alex@example.com",
        "phoneNumber": "+1234567890",
        "role": "customer"
      }
    }
    ```

### 5. Fetch User Registry (Admin Only)
*   **Endpoint**: `GET /api/auth/users`
*   **Access**: Private (Admin)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "count": 3,
      "users": [
        {
          "id": "60c72b2f9b1d8b2a5c8b4567",
          "name": "Alex Mercer",
          "email": "alex@example.com",
          "role": "customer"
        }
      ]
    }
    ```

### 6. Update User Role level (Admin Only)
*   **Endpoint**: `PATCH /api/auth/users/:id/role`
*   **Access**: Private (Admin)
*   **Request Body**:
    ```json
    {
      "role": "agent"
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "User role updated to agent successfully.",
      "user": { "id": "60c7...", "role": "agent" }
    }
    ```

---

## 🤖 Cognitive AI assistant Endpoints (`/api/ai`)

### 1. Submit Query to AI Assistant (RAG + Sentiment Auto-Escalator)
*   **Endpoint**: `POST /api/ai/chat`
*   **Access**: Private (Authenticated Users)
*   **Request Body**:
    ```json
    {
      "message": "I want a refund immediately, this product is defective!",
      "history": [
        { "sender": "user", "text": "Hello" },
        { "sender": "bot", "text": "How can I help you today?" }
      ],
      "language": "en"
    }
    ```
*   **Success Response** (200 OK) - *Highly Negative Sentiment with Auto-Escalation*:
    ```json
    {
      "success": true,
      "response": "⚠️ **Automated System Escalation Dispatched**\n\nI notice that you are experiencing severe issues and frustration with our service, and I sincerely apologize.\n\nTo resolve this immediately:\n* I have automatically lodged a **High-Priority Formal Complaint Ticket** for you:\n  * **Ticket ID:** `TKT-A8F9`\n  * **Assigned Agent:** **John Smith**\n  * **Priority:** 🚨 **High Priority Escalation**\n* Our senior support team has been dispatched, and they will review your message log and send a response directly to your **Complaints & Tickets** panel shortly.",
      "sources": [],
      "sentiment": {
        "sentiment": "Highly Negative",
        "score": 0.95,
        "frustration": true,
        "urgency": true,
        "anger": true
      },
      "escalated": {
        "autoEscalated": true,
        "ticketId": "TKT-A8F9",
        "agentName": "John Smith"
      },
      "createdAt": "2026-06-01T04:00:00.000Z"
    }
    ```

### 2. Fetch Cognitive Sentiment Logs & Analytics (Admin Only)
*   **Endpoint**: `GET /api/ai/sentiment-stats`
*   **Access**: Private (Admin)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "totals": {
        "positive": 142,
        "neutral": 68,
        "negative": 24,
        "highlyNegative": 6,
        "escaped": 6
      },
      "logs": [
        {
          "text": "I want a refund immediately, this product is defective!",
          "sentiment": "Highly Negative",
          "score": 0.95,
          "autoEscalated": true,
          "createdAt": "2026-06-01T04:00:00.000Z"
        }
      ]
    }
    ```

---

## 📚 Knowledge Base Endpoints (`/api/kb`)

### 1. Get All Knowledge Base Document Chunks
*   **Endpoint**: `GET /api/kb`
*   **Access**: Private (Admin & Support Agent)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "count": 1,
      "docs": [
        {
          "_id": "60c72b2f9b1d8b2a5c8b45a1",
          "title": "Refund Policy Overview",
          "content": "Customers can request a refund within 30 days of purchasing...",
          "source": "Manual Entry",
          "createdAt": "2026-06-01T02:00:00.000Z"
        }
      ]
    }
    ```

### 2. Manually Upload FAQ Text Article
*   **Endpoint**: `POST /api/kb/upload`
*   **Access**: Private (Admin Only)
*   **Request Body**:
    ```json
    {
      "title": "Return & Exchanges Procedure",
      "content": "Items can be exchanged through our user dashboard by specifying the exchange item catalog ID and printing the prepaid label."
    }
    ```
*   **Success Response** (201 Created):
    ```json
    {
      "success": true,
      "message": "Successfully chunked and indexed manual FAQ into 1 database records.",
      "result": {
        "chunkCount": 1
      }
    }
    ```

### 3. Upload FAQ File Attachment (Multi-Format)
*   **Endpoint**: `POST /api/kb/upload-file`
*   **Access**: Private (Admin Only)
*   **Request Method**: `POST`
*   **Request Headers**: `Content-Type: multipart/form-data`
*   **Payload (form-data)**:
    *   `file`: (Binary attachment, supports `TXT`, `JSON`, `PDF`, or `DOCX` files under 5MB)
*   **Success Response** (210 Created):
    ```json
    {
      "success": true,
      "message": "Successfully parsed and chunked file \"refund_guidelines.txt\" into 3 vector search document records."
    }
    ```

### 4. Delete Knowledge Chunk
*   **Endpoint**: `DELETE /api/kb/:id`
*   **Access**: Private (Admin Only)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "Knowledge document chunk successfully removed from vector search index."
    }
    ```

---

## 🎫 Ticket & Complaints Endpoints (`/api/tickets`)

### 1. Lodge Formal Complaint or Submit Ticket
*   **Endpoint**: `POST /api/tickets`
*   **Access**: Private (Customer)
*   **Request Headers**: `Content-Type: multipart/form-data`
*   **Payload (form-data)**:
    *   `title`: (Text string)
    *   `description`: (Text string)
    *   `category`: (Choice: `Delivery Issue`, `Refund Issue`, `Product Defect`, `Payment Issue`, `Technical Issue`, `Other`)
    *   `priority`: (Choice: `low`, `medium`, `high`)
    *   `isComplaint`: (Boolean `"true"` / `"false"`)
    *   `screenshots`: (Binary array of screenshots, max 3 files)
*   **Success Response** (201 Created):
    ```json
    {
      "success": true,
      "message": "Formal complaint lodged successfully. ID: TKT-B4D2.",
      "ticket": {
        "ticketId": "TKT-B4D2",
        "title": "Damaged items on delivery",
        "category": "Product Defect",
        "priority": "medium",
        "isComplaint": true,
        "status": "open",
        "attachments": [
          { "fileName": "photo.jpg", "fileUrl": "data:image/jpeg;base64,..." }
        ],
        "customerId": "60c72b2...",
        "messages": []
      }
    }
    ```

### 2. Search & List Tickets
*   **Endpoint**: `GET /api/tickets`
*   **Access**: Private (RBAC aware)
    *   *Customers*: Retrieves own tickets.
    *   *Agents & Admins*: Retrieves all tickets.
*   **Query Parameters**:
    *   `status`: (Filter by `open`, `assigned`, `in_progress`, `resolved`, `closed`)
    *   `priority`: (Filter by `low`, `medium`, `high`)
    *   `category`: (Filter by ticket category)
    *   `search`: (Sub-string matches of Ticket ID, Title, or Description)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "count": 1,
      "tickets": [
        {
          "ticketId": "TKT-B4D2",
          "title": "Damaged items on delivery",
          "status": "open",
          "priority": "medium",
          "customerId": { "id": "60c7...", "name": "Alex Mercer" }
        }
      ]
    }
    ```

### 3. Post Message Reply inside Ticket Conversation
*   **Endpoint**: `POST /api/tickets/:id/messages`
*   **Access**: Private (Assigned Agent, Admin, or Ticket Creator Customer)
*   **Request Body**:
    ```json
    {
      "message": "We have dispatched a replacement order. Please let us know if you need anything else."
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "Reply posted successfully!",
      "messages": [
        {
          "senderId": "60c7283...",
          "senderName": "Jane Smith",
          "message": "We have dispatched a replacement order. Please let us know if you need anything else.",
          "timestamp": "2026-06-01T04:10:00.000Z"
        }
      ]
    }
    ```

### 4. Update Status, Priority, or Claim Ticket
*   **Endpoint**: `PATCH /api/tickets/:id/status`
*   **Access**: Private (Agent & Admin Only)
*   **Request Body**:
    ```json
    {
      "status": "in_progress",
      "priority": "high",
      "claim": "true" 
    }
    ```
    *(Specifying `claim: true` automatically claims assignment by resolving `agentId` to the current user's profile and toggling status to `assigned`.)*
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "Ticket record updated successfully.",
      "ticket": { "ticketId": "TKT-B4D2", "status": "assigned", "agentId": "60c7..." }
    }
    ```

---

## 📦 Order Logistics Endpoints (`/api/orders`)

### 1. Order Logistics Search & Tracking
*   **Endpoint**: `GET /api/orders/track`
*   **Access**: Public (Supports guest tracking)
*   **Query Parameters**:
    *   `orderNumber`: (Order Code, e.g. `ORD-81729`)
    *   `email`: (Purchasing Customer's email)
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "order": {
        "orderNumber": "ORD-81729",
        "email": "alex@example.com",
        "productName": "Cognitive Smart Hub Pro",
        "carrier": "FedEx Express",
        "trackingNumber": "FEX-9988221",
        "status": "Shipped",
        "estimatedDelivery": "2026-06-08T00:00:00.000Z",
        "timeline": [
          {
            "status": "Processing",
            "description": "Payment verified. Order is initialized in database.",
            "location": "Core Warehouse",
            "timestamp": "2026-06-01T01:00:00.000Z"
          },
          {
            "status": "Shipped",
            "description": "Package reached Transit sorting status.",
            "location": "Dallas Sort Facility",
            "timestamp": "2026-06-02T10:30:00.000Z"
          }
        ]
      }
    }
    ```

### 2. Update Order Logistics Status (Agent / Admin Only)
*   **Endpoint**: `PATCH /api/orders/:id/status`
*   **Access**: Private (Agent & Admin Only)
*   **Request Body**:
    ```json
    {
      "status": "Out For Delivery",
      "description": "Package is on delivery vehicle with local courier.",
      "location": "Austin Logistics Hub"
    }
    ```
*   **Success Response** (200 OK):
    ```json
    {
      "success": true,
      "message": "Order logistics updated successfully.",
      "order": { "orderNumber": "ORD-81729", "status": "Out For Delivery" }
    }
    ```
