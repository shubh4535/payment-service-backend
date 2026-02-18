require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectDB = require("./config/db");
const paymentRoutes = require("./routes/paymentRoutes");
const paymentController = require("./controllers/paymentController");
const requestLogger = require("./middleware/requestLogger");

const app = express();

connectDB();

app.use(cors());
app.use(requestLogger);

// Webhook route (raw body required)
app.post(
  "/webhook",
  bodyParser.raw({ type: "application/json" }),
  paymentController.handleWebhook
);


// Normal JSON routes
app.use(express.json());
app.use("/api/payment", paymentRoutes);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);