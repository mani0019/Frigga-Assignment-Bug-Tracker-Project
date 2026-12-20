import express from 'express'
import { signin, signup, fetchDevs } from '../Controllers/userController.js'
import auth from '../middleware/auth.js'
const router = express.Router()

router.post('/signin', signin)
router.post('/signup', signup)
router.get('/dev', auth, fetchDevs)

export default router