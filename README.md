# Student Expense Tracker (Full‑Stack)

A beginner-friendly full‑stack project to track daily expenses with a clean dashboard UI and a Node.js + Express + MongoDB backend.

## Features

- Add an expense (title + amount)
- Auto-categorizes expenses (Food / Transport / Entertainment / Other)
- Recent expenses table (loads from database)
- Delete an expense (updates UI instantly)
- Total Spent card (updates dynamically)
- Spending Alert card (backend-driven alert)
- Budget Prediction card (backend-driven)
- Spending by Category chart (Chart.js, updates from real data)
- Friendly validation + error messages (frontend + backend)

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose

## APIs (Existing Endpoints)

Base URL: `http://127.0.0.1:5000`

- **POST** `/add-expense`  
  Body:
  ```json
  { "title": "Pizza", "amount": 250 }
  ```

- **GET** `/expenses`  
  Returns an array of expenses (newest first).

- **DELETE** `/delete-expense/:id`  
  Deletes an expense by MongoDB `_id`.

- **GET** `/alerts`  
  Returns a spending message (and an alert if food spending is too high).

- **GET** `/budget-predictor`  
  Returns budget summary + a prediction message.

## Local Setup (Run in 2 parts)

### 1) Backend

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project root (do **not** commit it):
   - Copy `.env.example` → `.env`
   - Put your real MongoDB connection string in:
     ```
     MONGO_URI=your_mongodb_connection_string
     ```
3. Start the backend:
   ```bash
   node server.js
   ```
4. You should see:
   - `DB connected`
   - `server is running on port 5000`

### 2) Frontend (Live Server)

- Open `index.html` using VS Code Live Server (or any simple static server).
- The frontend calls the backend at `http://127.0.0.1:5000`.
 ## Screenshots

### Dashboard Overview
![Dashboard](assets/Screenshot%202026-04-25%20114021.png)

### Add Expense + Pie Chart
![Add Expense](assets/Screenshot%202026-04-25%20114112.png)

### Expenses Table
![Expenses Table](assets/image.png)

## How to Test Quickly

- Add a few expenses like:
  - "Pizza" ₹200 → Food
  - "Metro card" ₹100 → Transport
  - "Netflix" ₹199 → Entertainment
- Verify:
  - Total Spent updates
  - Chart updates by category
  - Recent expenses shows newest first
  - Delete removes the expense and refreshes totals/chart
  - Alert and Budget Prediction cards update

## Project Purpose (Interview-friendly)

This project shows:

- Building REST APIs with Express
- Using MongoDB + Mongoose models
- Connecting a real dashboard UI to backend data
- Handling validations and errors in a user-friendly way
- Visualizing real-time data with Chart.js

## Notes

- No login/signup is included (intentionally kept simple).
- MongoDB credentials are never exposed; use `.env` locally.
