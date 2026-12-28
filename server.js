
const cors = require("cors");
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

// Serve frontend files from the public folder
app.use(express.static(path.join(__dirname, "public")));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("DB connected"))
  .catch(err => console.log(err));

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 1 },
  category: { type: String, required: true, trim: true },
  date: {
    type: Date,
    default: Date.now
  }
});

const Expense = mongoose.model("Expense", expenseSchema);

// Serve the Expense Tracker dashboard
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

function getCategory(title) {
  const text = String(title || "").toLowerCase();

  if (
    text.includes("pizza") ||
    text.includes("burger") ||
    text.includes("momos") ||
    text.includes("restaurant") ||
    text.includes("food") ||
    text.includes("cafe") ||
    text.includes("biryani") ||
    text.includes("canteen") ||
    text.includes("coffee") ||
    text.includes("tea")
  ) {
    return "Food";
  }

  if (
    text.includes("uber") ||
    text.includes("ola") ||
    text.includes("bus") ||
    text.includes("metro") ||
    text.includes("auto") ||
    text.includes("train") ||
    text.includes("petrol") ||
    text.includes("cab")
  ) {
    return "Transport";
  }

  if (
    text.includes("movie") ||
    text.includes("netflix") ||
    text.includes("spotify") ||
    text.includes("prime") ||
    text.includes("game") ||
    text.includes("concert")
  ) {
    return "Entertainment";
  }

  if (
    text.includes("clothes") ||
    text.includes("shoes") ||
    text.includes("amazon") ||
    text.includes("flipkart")
  ) {
    return "Shopping";
  }

  if (
    text.includes("rent") ||
    text.includes("electricity") ||
    text.includes("water") ||
    text.includes("wifi") ||
    text.includes("recharge")
  ) {
    return "Bills";
  }

  return "Other";
}

app.post("/add-expense", async (req, res) => {
  try {
    const rawTitle = req.body?.title;
    const rawAmount = req.body?.amount;
    const rawDate = req.body?.date;

    const title = String(rawTitle || "").trim();
    const amount = Number(rawAmount);

    if (!title) {
      return res.status(400).json({
        message: "Title is required"
      });
    }

    if (!Number.isFinite(amount)) {
      return res.status(400).json({
        message: "Amount must be a valid number"
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than 0"
      });
    }

    const category = getCategory(title);

    let expenseDate = new Date();

    if (rawDate && String(rawDate).trim() !== "") {
      const parsedDate = new Date(rawDate + "T00:00:00");

      if (!isNaN(parsedDate)) {
        expenseDate = parsedDate;
      }
    }

    const expense = new Expense({
      title,
      amount,
      category,
      date: expenseDate
    });

    await expense.save();

    res.json(expense);

  } catch (error) {
    console.error("add-expense error:", error);
    res.status(500).json({
      message: "Server error while adding expense"
    });
  }
});

app.get("/expenses", async (req, res) => {
  try {
    const data = await Expense.find().sort({ date: -1 });
    res.json(data);
  } catch (error) {
    console.error("expenses error:", error);
    res.status(500).json({
      message: "Server error while fetching expenses"
    });
  }
});

app.delete("/delete-expense/:id", async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Expense not found"
      });
    }

    res.json({
      message: "Expense deleted successfully",
      id: req.params.id
    });

  } catch (error) {
    console.error("delete-expense error:", error);
    res.status(500).json({
      message: "Server error while deleting expense"
    });
  }
});

app.get("/alerts", async (req, res) => {
  try {
    const expenses = await Expense.find();

    let total = 0;
    let foodTotal = 0;

    expenses.forEach((expense) => {
      total += expense.amount;

      if (expense.category === "Food") {
        foodTotal += expense.amount;
      }
    });

    if (total === 0) {
      return res.json({
        message: "No expenses added yet"
      });
    }

    if (foodTotal > total * 0.5) {
      return res.json({
        alert: "You are spending too much on food",
        foodSpent: foodTotal,
        totalSpent: total
      });
    }

    res.json({
      message: "Spending looks balanced",
      foodSpent: foodTotal,
      totalSpent: total
    });

  } catch (error) {
    console.error("alerts error:", error);
    res.status(500).json({
      message: "Server error while generating alerts"
    });
  }
});

app.get("/budget-predictor", async (req, res) => {
  try {
    const monthlyBudget = 5000;

    const expenses = await Expense.find();

    let totalSpent = 0;

    expenses.forEach((expense) => {
      totalSpent += expense.amount;
    });

    const today = new Date();
    const currentDay = today.getDate();

    const daysInMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    ).getDate();

    const remainingDays = daysInMonth - currentDay;
    const remainingMoney = monthlyBudget - totalSpent;

    const dailyAverage = totalSpent / currentDay;

    const moneyWillLastDays =
      totalSpent <= 0
        ? remainingDays
        : Math.max(0, Math.floor(remainingMoney / dailyAverage));

    res.json({
      monthlyBudget,
      totalSpent,
      remainingMoney,
      dailyAverage,
      remainingDays,
      moneyWillLastDays,
      message:
        totalSpent <= 0
          ? "No spending yet — your budget is fully available."
          : moneyWillLastDays >= remainingDays
          ? "Your budget can survive this month ✅"
          : "Warning: At this rate, your budget may finish early ⚠️"
    });

  } catch (error) {
    console.error("budget-predictor error:", error);
    res.status(500).json({
      message: "Server error while predicting budget"
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`server is running on port ${PORT}`);
});
