const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const passport = require("passport");
const session = require("express-session");

dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();

//  DATABASE 
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// PASSPORT 
require("./passport-config");

//  MIDDLEWARE 
app.use(cors({
  origin: "http://localhost:5000",  // Updated to match back-end port; change to 3000 if front-end is separate
  credentials: true
}));

app.use(express.json());

app.use(session({
  secret: process.env.JWT_SECRET || "secret_key",
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }  // Set to true in production with HTTPS
}));

app.use(passport.initialize());
app.use(passport.session());

// FRONTEND 
app.use(express.static(path.join(__dirname, "../Frontend")));

// AUTH ROUTES 
app.use('/auth', require('./routes/users'));

app.get("/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get("/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/auth.html" }),
  (req, res) => {
    res.redirect("/search.html");
  }
);

app.get("/logout", (req, res) => {
  req.logout(() => res.redirect("/"));
});

app.get("/auth/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      loggedIn: true,
      user: {
        name: req.user.name,
        email: req.user.email
      }
    });
  } else {
    res.json({ loggedIn: false });
  }
});

//  LIBRARY ROUTES 
app.use('/api/library', require('./routes/library'));

//  DEBUG (TEMP)
app.get("/debug/users", async (req, res) => {
  const users = await require('./models/User').find();
  res.json(users);
});

//  SERVER 
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);