# SplitEase — MERN Expense & Grocery Splitter

A full-stack MERN application for managing shared expenses, settling debts, and comparing grocery prices across Zepto, BigBasket, and Instamart.

---

## 🗂 Project Structure

```
splitease/
├── backend/
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication + admin guard
│   │   └── upload.js        # Multer config for receipt photos
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   ├── Expense.js
│   │   └── Settlement.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── groups.js
│   │   ├── expenses.js
│   │   └── settlements.js
│   ├── uploads/             # ← Create this folder manually!
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── MemberDashboard.jsx
    │   │   ├── GroupDetail.jsx
    │   │   ├── DebtList.jsx
    │   │   ├── PriceTable.jsx
    │   │   ├── Login.jsx
    │   │   ├── SetupAdmin.jsx
    │   │   └── Navbar.jsx
    │   ├── context/
    │   │   └── AppContext.jsx
    │   ├── App.jsx
    │   ├── App.css
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running on `localhost:27017`

### Step 1 — Backend

```bash
cd backend
mkdir uploads          # IMPORTANT: create the uploads folder
npm install
npm run dev            # Starts on http://localhost:5000
```

### Step 2 — Frontend

```bash
cd frontend
npm install
npm run dev            # Starts on http://localhost:5173
```

### Step 3 — First-Time Admin Setup

1. Open `http://localhost:5173` in your browser.
2. You'll be redirected to `/setup` to create the **Super Admin** account.
3. Fill in name, email, and password → Submit.
4. Log in with those credentials.

---

## 👥 Roles

| Feature | Super Admin | Member |
|---|---|---|
| Create groups | ✅ | ❌ |
| Register members | ✅ | ❌ |
| Add/remove members from group | ✅ | ❌ |
| Add expenses | ✅ | ✅ |
| View group expenses | ✅ | Own groups only |
| Record settlements | ✅ | ✅ |
| Delete settlements | ✅ | ❌ |
| Price comparison table | ✅ | ✅ |

---

## 💡 Core Logic

### Debt Formula
For each pair (A, B) in a group:

```
Balance(A owes B) =
  Σ(A's share in B's expenses)
  - Σ(B's share in A's expenses)
  - Σ(Cash settlements A → B)
  + Σ(Cash settlements B → A)
```

- If **positive** → A owes B → shown in **Red** for A
- If **positive** → B is owed → shown in **Green** for B
- Flips automatically when new expenses or settlements are recorded

### Settlement System
When A pays B cash:
1. Click **Settle** on the debt row
2. Enter the amount paid (pre-filled with full debt)
3. Add an optional note (e.g., "Paid via UPI")
4. Balances recalculate instantly

---

## 📸 Receipt Photos
- Uploaded via Multer to `backend/uploads/`
- Accessible at `http://localhost:5000/uploads/<filename>`
- Max size: 5MB (jpeg/jpg/png/gif/webp)

---

## 🛒 Grocery Price Comparison
Hardcoded comparison table for 20 common items across:
- **Zepto** (purple)
- **BigBasket** (green)  
- **Instamart** (orange)

Features: category filter, search, sort by platform price, best-deal highlighting, and cart total comparison.

---

## 🔐 Security Notes
- JWT tokens expire in 7 days
- Passwords are hashed with bcryptjs (10 rounds)
- Admin-only routes are protected server-side
- Members can only access groups they belong to

---

## ⚙️ Environment
Default values (set in code — change for production):

| Variable | Default |
|---|---|
| MongoDB URI | `mongodb://localhost:27017/expense_splitter` |
| Backend port | `5000` |
| Frontend port | `5173` |
| JWT secret | `expense_splitter_super_secret_2024` |

For production, move secrets to a `.env` file and use `process.env`.
