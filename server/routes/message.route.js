import e from "express";

const router = e.Router();

router.get('/send', (req, res) => {
    res.send('send message endpoint')
})

export default router;