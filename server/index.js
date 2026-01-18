import e from "express";
import dotenv from "dotenv";
import path from "path";
import messageRoutes from './routes/message.route.js';
import authRoutes from "./routes/auth.route.js";
import { connectDb } from "./lib/db.js";
const app = e();
dotenv.config();
const __dirname = path.resolve();
const PORT = process.env.PORT || 8080;
app.use(e.json())
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (process.env.NODE_ENV == "production") {
    app.use(e.static(path.join(__dirname, "../client/dist")));

    app.get(/.*/, (_, res) => {
        res.sendFile(path.join(__dirname, "../client", "dist", "index.html"))
    })
}

app.listen(PORT, () => {
    console.log(`server is running on ${PORT}`);
    connectDb()
})