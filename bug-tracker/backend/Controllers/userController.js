import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../Model/userModel.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 6

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

// Never send the password hash back to the client.
const toSafeUser = (user) => {
    const { password, ...safeUser } = user.toObject()
    return safeUser
}

const createToken = (user) =>
    jwt.sign(
        {
            email: user.email,
            role: user.role,
            userName: user.userName,
            id: user._id,
        },
        process.env.SECRET_KEY,
        { expiresIn: '1h' }
    )

export const signin = async (req, res) => {
    const { email, password } = req.body

    // typeof checks also block NoSQL operator injection such as { "$gt": "" }
    if (!isNonEmptyString(email) || !isNonEmptyString(password))
        return res.status(400).json({ message: 'Email and password are required' })

    try {
        const existingUser = await User.findOne({ email: email.trim().toLowerCase() })
        if (!existingUser) return res.status(404).json({ message: "User doesn't exist" })

        const isPasswordCorrect = await bcrypt.compare(password, existingUser.password)
        if (!isPasswordCorrect) return res.status(400).json({ message: 'Invalid password' })

        res.status(200).json({ result: toSafeUser(existingUser), token: createToken(existingUser) })
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const signup = async (req, res) => {
    const { email, password, userName, role } = req.body

    if (![email, password, userName, role].every(isNonEmptyString))
        return res.status(400).json({ message: 'All fields are required' })
    if (!EMAIL_REGEX.test(email.trim()))
        return res.status(400).json({ message: 'Please enter a valid email' })
    if (password.length < MIN_PASSWORD_LENGTH)
        return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` })
    if (!User.ROLES.includes(role))
        return res.status(400).json({ message: 'Invalid role' })

    try {
        const normalizedEmail = email.trim().toLowerCase()
        const existingUser = await User.findOne({ email: normalizedEmail })
        if (existingUser) return res.status(409).json({ message: 'User already exists' })

        const hashedPassword = await bcrypt.hash(password, 12)
        const result = await User.create({
            email: normalizedEmail,
            password: hashedPassword,
            userName: userName.trim(),
            role,
        })

        res.status(201).json({ result: toSafeUser(result), token: createToken(result) })
    } catch (error) {
        // 11000 = duplicate key (two signups racing past the findOne check)
        if (error.code === 11000) return res.status(409).json({ message: 'User already exists' })
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const fetchDevs = async (req, res) => {
    try {
        // exclude password hashes from the list
        const devs = await User.find({ role: 'developer' }).select('-password')
        res.status(200).json(devs)
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}