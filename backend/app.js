import express from "express"
import authrouter from "./routes/authRoute.js"
import cookieParser from "cookie-parser";


const app = express();
app.use(express.json())

app.use("/api/v1/auth",authrouter)

app.use(cookieParser())

export default app