import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import "dotenv/config";
export const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies.jwt;
        if (!token) {
            return res.status(401).json({ message: "unauthorized no token provided" })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.status(400).json({ message: "unauthorized invalid token" })
        }
        const user = await User.findById(decoded.userId);

        req.user = user;
        next();
    } catch (error) {
        console.log("error in protect route", error);
        res.status(500).json({ message: "internam server error" });
    }
}