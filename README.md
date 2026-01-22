# AI-Based PPE Compliance Detection and Alert System

This project is a full-stack AI system that detects PPE compliance (Helmet, Vest, Boots, Person) using an ONNX-based model, with a dashboard for viewing detection history, compliance stats, and user account features.

The system enables user login/signup, image upload for detection, violation history tracking, and compliance analytics for safety monitoring.

---

## 🧠 Key Features

* Real-time PPE detection (Helmet, Vest, Boots, Person)
* ONNX model inference via FastAPI
* Authentication (Signup/Login)
* Violation history logging
* Dashboard & compliance stats visualization
* MySQL database for persistent storage
* Clean, responsive frontend UI

---

## 🏗️ Tech Stack

**Frontend**

* Next.js 14 (TypeScript)
* Tailwind CSS + ShadCN UI

**Backend**

* FastAPI (Python)
* ONNX Runtime
* MySQL + SQLAlchemy
* JWT Auth

**Model**

* YOLO-based PPE model (exported to ONNX)

---

## 🚀 Running Locally

### Backend

```
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

```
npm install
npm run dev
```

---

## 👤 Author

**Jenifa Rahman**
