
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());


app.get("/api/health", (req, res) => {
  res.json({ status: "Backend is running" });
});

app.post("/api/users", async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: "Username and Email are required" });
    }

    const insertQuery = `
      INSERT INTO users (username, email)
      VALUES ($1, $2)
      RETURNING id, username, email, created_at;
    `;

    const result = await db.query(insertQuery, [
      username.trim(),
      email.trim().toLowerCase(),
    ]);

    res.status(201).json({
      success: true,
      user: result.rows[0],
    });
  } catch (err) {
    console.error("Error inserting user:", err);

    if (err.code === "23505") {
      return res.status(409).json({ error: "Email already exists" });
    }

    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
