const express = require("express");

const mainRouter = require("./routes/index");

const app = express();
const PORT = 3001;

app.use(express.json());

app.use("/", mainRouter);

app.listen(PORT, () => {
  console.log(`App is listening on Port: ${PORT}`);
});
