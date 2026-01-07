app.get("/map", (req, res) => {
  if (!req.session.user) {
    return res.status(401).send("Login required");
  }
  res.sendFile(__dirname + "/public/index.html");
});
