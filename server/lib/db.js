import mongoose from "mongoose";
import "dotenv/config";
export const connectDb = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_DB_URI);
        console.log("connect success", conn.connection.host)
    } catch (error) {
        console.log(error)
    }
}