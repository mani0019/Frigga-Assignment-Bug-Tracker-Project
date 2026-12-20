import dotenv from 'dotenv'
dotenv.config() // must load before anything reads process.env

import mongoose from 'mongoose'
import app from './app.js'

const PORT = process.env.PORT || 3350

if (!process.env.DB_URI || !process.env.SECRET_KEY) {
    console.error('Missing DB_URI or SECRET_KEY. Copy .env.example to .env and fill it in.')
    process.exit(1)
}

mongoose.connect(process.env.DB_URI)
    .then(() => {
        console.log('MongoDB connected')
        app.listen(PORT, () => console.log(`Server running on port : ${PORT}`))
    })
    .catch((error) => {
        console.error('MongoDB connection failed:', error.message)
        process.exit(1)
    })