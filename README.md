# Async Job Processing System (Redis + Worker Queues)

A fully containerized backend system for processing long‑running tasks asynchronously using **Redis**, **BullMQ**, **PostgreSQL**, and **Docker**.

This project demonstrates an industry‑standard architecture where a REST API enqueues jobs, background workers process them, and job lifecycle/status is tracked reliably in a database.

---

## ✨ Features

* Asynchronous job processing using **Redis + BullMQ**
* Separate **API service** and **Worker service**
* **PostgreSQL** for job persistence and status tracking
* **CSV generation** jobs with shared volume output
* **Email sending** jobs using **MailHog** (mock SMTP)
* Automatic **retry logic** (up to 3 attempts)
* Job **priority queues** (`high` and `default`)
* Fully **Dockerized** and reproducible setup

---

## 🧱 Architecture Overview

```
Client
  │
  ▼
REST API (Node.js + Express)
  │   ├── Stores job metadata (PostgreSQL)
  │   └── Enqueues job (Redis)
  ▼
Redis Queue (BullMQ)
  ▼
Worker Service (Node.js)
  │   ├── CSV generation → shared volume
  │   └── Email sending → MailHog
  ▼
PostgreSQL (job status + results)
```

---

## 📁 Project Structure

```
async-job-processing-system/
├── docker-compose.yml
├── Dockerfile
├── package.json
├── .env.example
├── README.md
├── output/              # CSV files written here
│   └── .gitkeep
├── seeds/
│   └── 001_create_jobs_table.sql
└── src/
    ├── app.js
    ├── worker.js
    ├── db.js
    ├── queues/
    │   └── jobQueue.js
    ├── routes/
    │   └── jobs.js
    └── services/
        ├── csvService.js
        └── emailService.js
```

---

## ⚙️ Prerequisites

Make sure you have the following installed:

* **Docker** (v20+)
* **Docker Compose** (v2+)
* **Git Bash / Terminal**

No local Node.js, Redis, or PostgreSQL installation is required.

---

## 🔐 Environment Variables

Create a `.env` file using the template below.

### `.env.example`

```env
# Application
API_PORT=3000

# Database
DATABASE_URL=postgresql://user:password@db:5432/jobs_db
DB_USER=user
DB_PASSWORD=password
DB_NAME=jobs_db

# Redis
REDIS_URL=redis://redis:6379

# Email (MailHog)
MAIL_HOST=mailhog
MAIL_PORT=1025
MAIL_FROM=noreply@example.com
```

👉 Copy this file to `.env` before running.

---

## ▶️ Running the Project (One Command)

From the project root:

```bash
docker-compose up --build
```

### Expected output:

* PostgreSQL initializes and creates `jobs` table
* Redis starts successfully
* MailHog UI available
* API logs: `API running on 3000`
* Worker starts without errors

---

## 🌐 Service Access

| Service    | URL                                            |
| ---------- | ---------------------------------------------- |
| API        | [http://localhost:3000](http://localhost:3000) |
| MailHog UI | [http://localhost:8025](http://localhost:8025) |
| Redis      | redis://localhost:6379                         |
| PostgreSQL | localhost:5432                                 |

---

## 🧪 Testing the System (Step‑by‑Step)

### 1️⃣ Create a CSV Export Job

```bash
curl -X POST http://localhost:3000/jobs \
-H "Content-Type: application/json" \
-d '{
  "type": "CSV_EXPORT",
  "payload": {
    "data": [
      {"id":1,"name":"Alice","email":"alice@test.com"},
      {"id":2,"name":"Bob","email":"bob@test.com"}
    ]
  }
}'
```

Response:

```json
{ "jobId": "<UUID>" }
```

---

### 2️⃣ Verify CSV Output

```bash
ls output
```

Expected:

```
<jobId>.csv
```

View file:

```bash
cat output/<jobId>.csv
```

Expected content:

```
id,name,email
1,Alice,alice@test.com
2,Bob,bob@test.com
```

---

### 3️⃣ Check Job Status

```bash
curl http://localhost:3000/jobs/<jobId>
```

Expected fields:

* `status: completed`
* `attempts: 1`
* `result.filePath`

---

### 4️⃣ Create an Email Job

```bash
curl -X POST http://localhost:3000/jobs \
-H "Content-Type: application/json" \
-d '{
  "type": "EMAIL_SEND",
  "payload": {
    "to": "user@test.com",
    "subject": "Async Job Success",
    "body": "Your CSV job was processed successfully."
  }
}'
```

---

### 5️⃣ Verify Email (Browser)

Open:

```
http://localhost:8025
```

You should see:

* Inbox (1)
* Correct To / Subject / Body

---

### 6️⃣ Verify Email via Bash (No Browser)

```bash
curl http://localhost:8025/api/v2/messages
```

Confirms MailHog delivery via CLI.

---

## 🔁 Retry Logic (Automatic)

* Jobs retry up to **3 times** on failure
* `attempts` column increments automatically
* After 3 failures → job marked `failed`

This was verified using EMAIL_SEND jobs.

---

## 🚦 Job Lifecycle States

* `pending` → created
* `processing` → picked by worker
* `completed` → success
* `failed` → after retries exhausted

---

## 🧹 Stopping the System

```bash
Ctrl + C
docker-compose down
```

To reset everything (including DB & Redis data):

```bash
docker-compose down -v
```


---

## 👨‍💻 Author
Prasanna Thoram
---


