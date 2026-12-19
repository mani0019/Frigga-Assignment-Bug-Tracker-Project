import { configureStore } from '@reduxjs/toolkit'
import bugs from './Controllers/slices/bugsSlice'
import auth from './Controllers/slices/authSlice'
import users from './Controllers/slices/usersSlice'

const store = configureStore({ reducer: { bugs, auth, users } })

export default store
