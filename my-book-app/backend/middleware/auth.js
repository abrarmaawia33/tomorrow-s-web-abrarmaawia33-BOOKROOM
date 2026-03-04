module.exports = (req, res, next) => {
  console.log("Auth check: isAuthenticated =", req.isAuthenticated());  // this for debugging
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next(); // user is logged in
  }
  // If using JWT later, check token here
  res.status(401).json({ error: "You must be logged in to access this page." });
};