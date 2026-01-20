import User from "../models/user.model.js";
import bcrypt from 'bcryptjs';
import { generateToken } from "../lib/utils.js";
import { sendWelcomeEmail } from "../emails/emailHandlers.js";
export const signUp = async (req, res) => {
    const { fullName, email, password } = req.body;

    try {
        if (!fullName || !email || !email) {
            return res.status(400).json({ message: 'all fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'password is short 6 characters are required' });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'valid email is required' })
        }
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ messgae: "user already exists" })
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPasword = await bcrypt.hash(password, salt);

        const newUser = new User(
            {
                fullName,
                email,
                password: hashedPasword
            }
        )

        if (newUser) {
            // generateToken(newUser._id, res);
            const savedUser = await newUser.save();
            generateToken(savedUser._id, res)
            res.status(201).json({
                fullName: newUser.fullName,
                profilePic: newUser.profilePic,
                email: newUser.email,
                _id: newUser._id
            });

            try {
                await sendWelcomeEmail(savedUser.email, savedUser.fullName, process.env.CLIENT_URL)
            } catch (error) {
                console.error("failed to send welcome email")
            }
        } else {
            res.status(400).json({ message: "failed to create user" })
        }
    } catch (error) {
        console.log("error in signup", error);
        res.status(500).json({ message: 'internal server error' })
    }
}

export const login = async (req, res) => {

}