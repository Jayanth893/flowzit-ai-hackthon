# 🧪 CareBot AI – Verification & Test Cases

This document defines the comprehensive manual and integration test suites to certify that all features of **CareBot AI** operate successfully in development and production environments.

---

## 🔑 Test Suite A: Authentication, Session Rotation, and RBAC

### Test Case A1: Customer Registration and JWT Issuance
*   **Objective**: Verify that customers can successfully register and receive session credentials.
*   **Request URL**: `POST /api/auth/register`
*   **Payload (JSON)**:
    ```json
    {
      "name": "Jane Customer",
      "email": "jane@example.com",
      "phoneNumber": "+15550199",
      "password": "customerpass123",
      "confirmPassword": "customerpass123"
    }
    ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `201 Created`.
    2.  JSON object has `success: true`.
    3.  `accessToken` and `refreshToken` strings are populated.
    4.  `user.role` is set to `customer` by default.

### Test Case A2: Token Rotation and Refresh Session
*   **Objective**: Verify that the authentication system rotated refresh tokens to prevent session hijacking.
*   **Request URL**: `POST /api/auth/refresh`
*   **Payload (JSON)**:
    ```json
    {
      "refreshToken": "<refreshToken_from_A1>"
    }
    ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `200 OK`.
    2.  New `accessToken` and `refreshToken` strings are successfully generated.
    3.  Attempting to reuse the old `refreshToken` a second time fails with HTTP `401 Unauthorized` (confirming token rotation is enforced).

### Test Case A3: Role-Based Access Control (RBAC) Guard Enforcement
*   **Objective**: Certify that unauthorized customer accounts are strictly blocked from admin-only endpoints.
*   **Request URL**: `GET /api/auth/users`
*   **Request Headers**: `Authorization: Bearer <customer_accessToken>`
*   **Verification Checkpoints**:
    1.  Response returns HTTP `403 Forbidden`.
    2.  JSON body has `success: false`.
    3.  Access is permitted only when repeating the request with an Admin JWT token (returning HTTP `200 OK` and a user array).

---

## 🤖 Test Suite B: AI Chat, Semantic RAG, and Sentiment Auto-Escalation

### Test Case B1: RAG Semantic Context Injection
*   **Objective**: Confirm that user queries match pre-indexed database knowledge chunks and inject citations.
*   **Prerequisites**: Add a mock knowledge base chunk detailing "Vip Members get a 40% discount".
*   **Request URL**: `POST /api/ai/chat`
*   **Request Headers**: `Authorization: Bearer <customer_accessToken>`
*   **Payload (JSON)**:
    ```json
    {
      "message": "Do vip members get any discount?",
      "language": "en"
    }
    ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `200 OK`.
    2.  JSON body contains `success: true`.
    3.  The response text includes mentions of the "40% discount" policy.
    4.  `sources` array contains a citation referencing the "Vip Members" document title.

### Test Case B2: Cognitive Sentiment Monitoring & Escalation (Highly Negative)
*   **Objective**: Ensure that a highly frustrated customer message triggers anger alerts, auto-logs a ticket, assigns an agent, and overrides the chatbot response with a formal complaint notice.
*   **Request URL**: `POST /api/ai/chat`
*   **Request Headers**: `Authorization: Bearer <customer_accessToken>`
*   **Payload (JSON)**:
    ```json
    {
      "message": "This defective smart hub is garbage! I demand my refund immediately or I am filing a lawsuit!",
      "language": "en"
    }
    ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `200 OK`.
    2.  `sentiment.sentiment` evaluates to `Highly Negative`.
    3.  `sentiment.anger`, `sentiment.frustration`, and `sentiment.urgency` flags are all `true`.
    4.  `escalated.autoEscalated` evaluates to `true` and returns a generated `ticketId`.
    5.  `response` string contains the empathetic system escalation message: `⚠️ Automated System Escalation Dispatched` and references the ticket ID and assigned support agent.
    6.  Verifying `/api/tickets` confirms a new high-priority ticket with title `[Automated Escalation] Highly Negative Customer Sentiment` has been created.

---

## 📚 Test Suite C: Document Pipeline and Vector Indexing

### Test Case C1: Manual FAQ Document Ingestion
*   **Objective**: Confirm administrators can manually publish text FAQs into the vector search catalog.
*   **Request URL**: `POST /api/kb/upload`
*   **Request Headers**: `Authorization: Bearer <admin_accessToken>`
*   **Payload (JSON)**:
    ```json
    {
      "title": "Extended Holiday Returns",
      "content": "All items bought between Nov 1 and Dec 31 can be returned up to Jan 31 of the following year."
    }
    ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `201 Created`.
    2.  JSON returns `success: true`.
    3.  `result.chunkCount` indicates the document was parsed into at least 1 searchable database segment.

### Test Case C2: FAQ Multi-Format File Ingestion (JSON FAQ List)
*   **Objective**: Confirm that administrators can batch-import FAQ arrays via standard structured JSON documents.
*   **Request URL**: `POST /api/kb/upload-file`
*   **Request Headers**:
    *   `Authorization: Bearer <admin_accessToken>`
    *   `Content-Type: multipart/form-data`
*   **Payload (Multipart)**:
    *   `file`: `faqs.json` containing:
        ```json
        [
          { "question": "Can I cancel my order?", "answer": "Orders can be cancelled before they reach Shipped status." },
          { "question": "Are shipping fees refundable?", "answer": "No, outbound shipping fees are non-refundable." }
        ]
        ```
*   **Verification Checkpoints**:
    1.  Response returns HTTP `201 Created`.
    2.  Message reports `Successfully parsed JSON file and seeded FAQ list`.
    3.  Querying `/api/kb` contains the two separate cancelled order and shipping fee FAQ chunks.

---

## 🎫 Test Suite D: Ticket & Complaint Life Cycle

### Test Case D1: Formal Complaint Submission with Screenshot Attachments
*   **Objective**: Certify that customers can submit formal complaints along with proof/screenshots.
*   **Request URL**: `POST /api/tickets`
*   **Request Headers**:
    *   `Authorization: Bearer <customer_accessToken>`
    *   `Content-Type: multipart/form-data`
*   **Payload (Multipart)**:
    *   `title`: "Damaged packaging upon arrival"
    *   `description`: "The external cardboard box was completely waterlogged and torn."
    *   `category`: "Product Defect"
    *   `priority`: "medium"
    *   `isComplaint`: "true"
    *   `screenshots`: (Attach a test image file `proof.jpg`)
*   **Verification Checkpoints**:
    1.  Response returns HTTP `201 Created`.
    2.  `ticket.isComplaint` is `true`.
    3.  `ticket.attachments` contains at least 1 record with `fileName: "proof.jpg"` and a Base64-encoded `fileUrl` data preview string.

### Test Case D2: Conversation Threading and Auto-Status Shift
*   **Objective**: Validate conversational chat within tickets and ensure agent responses shift the ticket status.
*   **Step 1**: Customer posts a follow-up query:
    *   **Request URL**: `POST /api/tickets/<ticket_id>/messages`
    *   **Headers**: `Authorization: Bearer <customer_accessToken>`
    *   **Payload**: `{"message": "Any updates on my ticket?"}`
    *   *Check*: HTTP `200 OK` and message is added to array.
*   **Step 2**: Support agent replies:
    *   **Request URL**: `POST /api/tickets/<ticket_id>/messages`
    *   **Headers**: `Authorization: Bearer <agent_accessToken>`
    *   **Payload**: `{"message": "I am reviewing this with the shipping carrier right now."}`
*   **Verification Checkpoints**:
    1.  Response returns HTTP `200 OK`.
    2.  Agent reply is appended to `messages`.
    3.  Verifying the ticket record (`GET /api/tickets/<ticket_id>`) confirms the ticket status has shifted from `open` to `in_progress` automatically.

---

## 📦 Test Suite E: Order Tracking Logistics

### Test Case E1: Guest Checkout Search & Tracking
*   **Objective**: Confirm users can track orders without logging in.
*   **Request URL**: `GET /api/orders/track?orderNumber=ORD-99881&email=guest@example.com`
*   **Verification Checkpoints**:
    1.  Response returns HTTP `200 OK`.
    2.  Order payload is served containing estimated delivery dates and a logistics tracking timeline array.
    3.  Repeating the query with an incorrect email returns HTTP `404 Not Found`.
