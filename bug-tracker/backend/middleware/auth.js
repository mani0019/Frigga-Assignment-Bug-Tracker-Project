import jwt from 'jsonwebtoken'

// Verifies the Bearer token and attaches the caller's identity to the request.
// Always answers the request on failure (previously it hung forever).
const auth = (req, res, next) => {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer '))
        return res.status(401).json({ message: 'Authentication required' })

    try {
        const decoded = jwt.verify(header.split(' ')[1], process.env.SECRET_KEY)
        req.userId = decoded.id
        req.userRole = decoded.role
        req.userName = decoded.userName
        next()
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token' })
    }
}

export default auth