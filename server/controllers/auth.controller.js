import User from "../models/user.model.js";
import bcrypt from 'bcryptjs';
import { generateToken } from "../lib/utils.js";
import { sendWelcomeEmail } from "../emails/emailHandlers.js";
import cloudinary from "../lib/cloudinary.js";
export const signup = async (req, res) => {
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
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "email and pass are required" })
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        generateToken(user._id, res);

        res.status(201).json({
            fullName: user.fullName,
            profilePic: user.profilePic,
            email: user.email,
            _id: user._id
        });


    } catch (error) {
        console.error("error in login controller", error)
        res.status(500).json({ message: "internal server error" })
    }
}

export const logout = (_, res) => {
    res.cookie("jwt", "", { maxAge: 0 });
    res.status(200).json({ message: "logged out successfully" })
}

export const updateProfile = async (req, res) => {
    try {
        const { profilePic } = req.body;
        if (!profilePic) {
            return res.status(400).json({ message: "profile pic is required" });
        }
        const userId = req.user._id;

        const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const updatedUser = await User.findByIdAndUpdate(userId, { profilePic: uploadResponse.secure_url }, { new: true });

        res.status(200).json(updatedUser)
    } catch (error) {

    }
}