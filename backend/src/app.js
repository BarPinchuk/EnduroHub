import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes/index.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api", routes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "EnduroHub API is running" });
});

export default app;
