//jshint esversion:6

require('dotenv').config();
const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const app = express();
const port = process.env.PORT || 3000;
const saltRounds = 10;

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/userDB");

// Schema
const userSchema = new mongoose.Schema({
 email: String,
 password: String
});

const User = mongoose.model("User", userSchema);

// Routes
app.get("/", (req, res) => {
 res.render("home");
});

app.get("/login", (req, res) => {
 res.render("login");
});

app.get("/register", (req, res) => {
 res.render("register");
});

// Register
app.post("/register", async (req, res) => {
 try {
  const hashedPassword = await bcrypt.hash(req.body.password, saltRounds);

  const newUser = new User({
   email: req.body.username,
   password: hashedPassword
  });

  await newUser.save();
  res.redirect("/");
 } catch (err) {
  console.error(err);
  res.status(500).send("Registration failed");
 }
});

// Login
app.post("/login", async (req, res) => {
 try {
  const user = await User.findOne({ email: req.body.username });

  if (!user) {
   return res.send("User not found");
  }

  const match = await bcrypt.compare(req.body.password, user.password);

  if (match) {
   res.render("secrets");
  } else {
   res.send("Incorrect password");
  }
 } catch (err) {
  console.error(err);
  res.status(500).send("Login error");
 }
});

app.listen(port, () => {
 console.log(`Server running on port ${port}`);
});
