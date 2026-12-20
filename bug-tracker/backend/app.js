import express from 'express'
import cors from 'cors'

import bugRoutes from './Routes/bugRoutes.js'
import userRoutes from './Routes/userRoutes.js'

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cors())

app.use('/bugs', bugRoutes)
app.use('/user', userRoutes)

app.use((req, res) => res.status(404).json({ message: 'Route not found' }))
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed')
        return res.status(400).json({ message: 'Invalid JSON body' })
    console.error(err)
    res.status(500).json({ message: 'Something went wrong' })
})

export default app