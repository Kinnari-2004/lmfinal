# 📚 LibraryMS — Library Management System

A full-stack library management system built with **Angular 19** (standalone components) and a **Node.js/Express** JSON-file backend. Features a lavender-themed UI with role-based access for members and librarians.

---

## 🚀 Quick Start

### 1. Start the Backend Server
```bash
cd server
npm install
node server.js
# Runs on http://localhost:3001
```

### 2. Start the Angular App
```bash
# In the project root
npm install
npm start
# Runs on http://localhost:4200
```

### Test Credentials
| Role      | Username | Password |
|-----------|----------|----------|
| Librarian | admin    | admin123 |
| Member    | user1    | user123  |

## ✨ Features

### Member (User) Side
- Browse full book catalogue with search and category filter
- View individual book detail page with cover image, availability, copy counts
- Borrow a book (up to 3 at a time)
- Return a book
- Renew a book up to 2 times (not allowed when overdue)
- View active loans with due date countdown and status badges
- View full borrow history
- See and pay outstanding fines

### Librarian Side
- Dashboard with live stats: titles, copies, members, active loans, overdue count, unpaid fines
- Overdue books report with borrower details, days overdue, and current fine
- Add, edit, delete books (including cover image URL with live preview)
- Search and filter users by name/username/email, role, status
- Click any user to open a slide-in detail panel showing:
  - Full profile (email, phone, address, join date)
  - Borrow stats (total / active / returned / overdue)
  - Live calculated outstanding fines
  - Active loans with live fine breakdown
  - Full borrow history (paginated)
  - Activate / Deactivate account

## 🧱 Angular Architecture

- **Standalone components** throughout — no NgModules
- **Lazy loading** via `loadChildren` (feature routes) and `loadComponent` (individual pages)
- **JWT auth** stored in `localStorage`, attached via `HttpInterceptor`
- **Reactive state** — `AuthService` exposes `currentUser$` as `BehaviorSubject`
- **Route guards** — `authGuard` (logged in), `librarianGuard` (role check)
- **Change detection** — `OnPush` on display-only components (`BookCardComponent`)
- **Subscription cleanup** — `takeUntil(destroy$)` pattern on all components
- **Forms** — Template-driven (login/register), Reactive (book form)
- **Custom pipes** — `daysUntil`, `overdueStatus`, `truncate`
- **Custom directives** — `appHighlight` (attribute), `appRole` (structural)

## 🗃️ Data Storage

The backend uses flat JSON files (no database required):

| File | Contents |
|------|----------|
| `server/data/books.json` | All books with copy counts |
| `server/data/users.json` | All users with fine totals |
| `server/data/issues.json` | All borrow records |
