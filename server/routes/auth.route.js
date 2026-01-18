import e from "express";
import { signUp } from "../controllers/auth.controller.js";
const router = e.Router();

router.post("/signup", signUp);
router.get("/login", (req, res) => {
    res.send("login req")
});
router.get("/logout", (req, res) => {
    res.send("logout req")
});

export default router;
