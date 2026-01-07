app.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).send("Fill all fields");

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (email, password) VALUES ($1,$2)",
    [email, hash]
  );
  res.send("User created");
});
