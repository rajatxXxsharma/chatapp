import e from "express";

const router = e.Router();

router.get("/signup", (req, res) => {
    res.send("signup req")
});
router.get("/login", (req, res) => {
    res.send("login req")
});
router.get("/logout", (req, res) => {
    res.send("logout req")
});

export default router;
