import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./dbconnection/db.js";
import authRoute from "./routes/authRoute.js";  
import incomeRoute from "./routes/incomeRoute.js"
import expenseRoute from "./routes/expenseRoute.js"
import dashboardRoute from "./routes/dashboardRoute.js"
import {errorHandler} from "./middlewares/errorMiddleware.js"

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/income",incomeRoute)
app.use("/api/v1/expense",expenseRoute)
app.use("/api/v1/dashboard",dashboardRoute)

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found",
        path: req.originalUrl,
        method: req.method
    });
});

app.use(errorHandler);

(async () => {
    try {
        await connectDB();
        console.log("DB Connected!");

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server RUNNING: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server Failed:", error);
        process.exit(1);
    }
})();
