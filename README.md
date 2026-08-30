# Job Application Tracker

A production-quality personal CRM and Kanban board for job seekers to log every job application and move it through a responsive pipeline: **Applied → Interview → Offer → Rejected**.

---

## 🚀 Features

- **Drag-and-Drop Kanban Board**: Powered by `@hello-pangea/dnd` with optimistic UI updates and live Firestore sync.
- **Accessible Keyboard & Mobile Controls**: Alternative status picker on every card and detail view.
- **Analytics & Pipeline Dashboard**: Real-time conversion metrics, status breakdown bar charts, and follow-up reminder alerts.
- **Searchable List View with CSV Export**: Multi-column sorting, text search, status filters, and instant CSV export for offline backup.
- **Complete Application Details & Timeline**: Record company, role, status, dates, compensation, location, job URLs, recruiter contacts, and interview notes.
- **Per-User Isolation**: Secured with Firestore Security Rules ensuring users can only read and write their own documents.

---

## 🏗️ Architecture & Firestore Data Model

### Data Collections

```
users (collection)
  └── {uid} (document)
        - name: string
        - email: string
        - createdAt: timestamp

users/{uid}/applications (sub-collection)
  └── {applicationId} (document)
        - company: string
        - role: string
        - status: "Applied" | "Interview" | "Offer" | "Rejected"
        - dateApplied: string (YYYY-MM-DD)
        - notes: string
        - location?: string
        - salary?: string
        - jobUrl?: string
        - followUpDate?: string (YYYY-MM-DD)
        - createdAt: timestamp
        - updatedAt: timestamp
```

### Security Rules (`firestore.rules`)

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /applications/{applicationId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

---

## 🛠️ Local Setup & Deployment

### 1. Prerequisites
- Node.js (v18 or higher)
- A Firebase project (Google Cloud / Firebase Console)

### 2. Firebase Project Configuration
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Under **Authentication**, enable the **Email/Password** provider.
3. Under **Firestore Database**, create a database and deploy the rules from `firestore.rules`.
4. Register a Web App in your Firebase project and copy the configuration into `firebase-applet-config.json`.

### 3. Installation & Running
```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```

---

## 🔒 Security
- Authentication is restricted to authorized email/password credentials.
- All Firestore queries are scoped strictly to the current user's UID (`/users/{uid}/applications`).
