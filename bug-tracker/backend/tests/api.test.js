import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

import app from '../app.js'
import User from '../Model/userModel.js'
import Bug from '../Model/BugModel.js'

let mongod

beforeAll(async () => {
    mongod = await MongoMemoryServer.create()
    await mongoose.connect(mongod.getUri())
    await User.init() // make sure the unique email index exists
})

afterAll(async () => {
    await mongoose.disconnect()
    await mongod.stop()
})

beforeEach(async () => {
    await User.deleteMany({})
    await Bug.deleteMany({})
})

// ---------- helpers ----------
const signup = (overrides = {}) =>
    request(app).post('/user/signup').send({
        userName: 'alice',
        email: 'alice@example.com',
        password: 'secret123',
        role: 'admin',
        ...overrides,
    })

const makeUser = async (overrides = {}) => {
    const res = await signup(overrides)
    return { token: res.body.token, user: res.body.result }
}

const validBug = (overrides = {}) => ({
    title: 'Login button broken',
    version: '1.0.0',
    priority: '1',
    steps: 'Open login page and click login',
    details: 'Nothing happens on click',
    assigned: 'dev1',
    ...overrides,
})

const authed = (method, url, token) =>
    request(app)[method](url).set('Authorization', `Bearer ${token}`)

const createBug = (token, overrides) =>
    authed('post', '/bugs', token).send(validBug(overrides))

// ---------- auth ----------
describe('POST /user/signup', () => {
    it('creates a user and does not leak the password hash', async () => {
        const res = await signup()
        expect(res.status).toBe(201)
        expect(res.body.token).toBeTruthy()
        expect(res.body.result.email).toBe('alice@example.com')
        expect(res.body.result.password).toBeUndefined()
    })

    it('stores a hashed password, not plain text', async () => {
        await signup()
        const stored = await User.findOne({ email: 'alice@example.com' })
        expect(stored.password).not.toBe('secret123')
    })

    it('rejects a duplicate email with 409 (case-insensitive)', async () => {
        await signup()
        const res = await signup({ email: 'ALICE@example.com' })
        expect(res.status).toBe(409)
        expect(await User.countDocuments()).toBe(1)
    })

    it('rejects missing fields, bad email, short password and bad role', async () => {
        expect((await signup({ userName: '' })).status).toBe(400)
        expect((await signup({ email: 'not-an-email' })).status).toBe(400)
        expect((await signup({ password: '123' })).status).toBe(400)
        expect((await signup({ role: 'superuser' })).status).toBe(400)
    })
})

describe('POST /user/signin', () => {
    it('logs in with correct credentials', async () => {
        await signup()
        const res = await request(app).post('/user/signin')
            .send({ email: 'alice@example.com', password: 'secret123' })
        expect(res.status).toBe(200)
        expect(res.body.token).toBeTruthy()
        expect(res.body.result.password).toBeUndefined()
    })

    it('returns 400 for a wrong password', async () => {
        await signup()
        const res = await request(app).post('/user/signin')
            .send({ email: 'alice@example.com', password: 'wrongpass' })
        expect(res.status).toBe(400)
    })

    it('returns 404 for an unknown user', async () => {
        const res = await request(app).post('/user/signin')
            .send({ email: 'nobody@example.com', password: 'secret123' })
        expect(res.status).toBe(404)
    })

    it('blocks NoSQL operator injection', async () => {
        await signup()
        const res = await request(app).post('/user/signin')
            .send({ email: { $gt: '' }, password: 'secret123' })
        expect(res.status).toBe(400)
    })
})

describe('auth middleware', () => {
    it('returns 401 without a token', async () => {
        expect((await request(app).get('/bugs')).status).toBe(401)
        expect((await request(app).post('/bugs').send(validBug())).status).toBe(401)
    })

    it('returns 401 for a garbage token', async () => {
        const res = await request(app).get('/bugs').set('Authorization', 'Bearer not.a.token')
        expect(res.status).toBe(401)
    })
})

// ---------- bugs ----------
describe('bug CRUD', () => {
    it('admin creates a bug; creator and name come from the token', async () => {
        const { token, user } = await makeUser()
        const res = await createBug(token, { creator: 'hacker' })
        expect(res.status).toBe(201)
        expect(res.body.creator).toBe(String(user._id))
        expect(res.body.name).toBe('alice')
        expect(res.body.isResolved).toBe(false)
    })

    it('lists, updates and deletes a bug as its creator', async () => {
        const { token } = await makeUser()
        const { body: bug } = await createBug(token)

        const list = await authed('get', '/bugs', token)
        expect(list.status).toBe(200)
        expect(list.body).toHaveLength(1)

        const updated = await authed('patch', `/bugs/${bug._id}`, token).send({ title: 'New title' })
        expect(updated.status).toBe(200)
        expect(updated.body.title).toBe('New title')

        const del = await authed('delete', `/bugs/${bug._id}`, token)
        expect(del.status).toBe(200)
        expect(await Bug.countDocuments()).toBe(0)
    })

    it('rejects an invalid bug (missing title, bad priority) with 400', async () => {
        const { token } = await makeUser()
        expect((await createBug(token, { title: '' })).status).toBe(400)
        expect((await createBug(token, { priority: '9' })).status).toBe(400)
    })

    it('does not let a client overwrite creator via update', async () => {
        const { token, user } = await makeUser()
        const { body: bug } = await createBug(token)
        const res = await authed('patch', `/bugs/${bug._id}`, token).send({ creator: 'someone-else' })
        expect(res.status).toBe(200)
        expect(res.body.creator).toBe(String(user._id))
    })

    it('toggles resolved status', async () => {
        const { token } = await makeUser()
        const { body: bug } = await createBug(token)
        const first = await authed('patch', `/bugs/${bug._id}/isResolved`, token)
        expect(first.body.isResolved).toBe(true)
        const second = await authed('patch', `/bugs/${bug._id}/isResolved`, token)
        expect(second.body.isResolved).toBe(false)
    })

    it('returns 404 for invalid or unknown ids', async () => {
        const { token } = await makeUser()
        expect((await authed('patch', '/bugs/not-an-id', token).send({})).status).toBe(404)
        const missing = new mongoose.Types.ObjectId()
        expect((await authed('delete', `/bugs/${missing}`, token)).status).toBe(404)
        expect((await authed('patch', `/bugs/${missing}/isResolved`, token)).status).toBe(404)
    })
})

// ---------- permissions ----------
describe('permissions', () => {
    it('developers cannot create bugs', async () => {
        const { token } = await makeUser({ userName: 'dev1', email: 'dev1@example.com', role: 'developer' })
        expect((await createBug(token)).status).toBe(403)
    })

    it('another admin cannot edit, delete or resolve someone else\'s bug', async () => {
        const owner = await makeUser()
        const other = await makeUser({ userName: 'bob', email: 'bob@example.com' })
        const { body: bug } = await createBug(owner.token)

        expect((await authed('patch', `/bugs/${bug._id}`, other.token).send({ title: 'x' })).status).toBe(403)
        expect((await authed('delete', `/bugs/${bug._id}`, other.token)).status).toBe(403)
        expect((await authed('patch', `/bugs/${bug._id}/isResolved`, other.token)).status).toBe(403)
        expect(await Bug.countDocuments()).toBe(1)
    })
})

describe('PATCH /bugs/:id/devRespond', () => {
    const setup = async () => {
        const admin = await makeUser()
        const dev1 = await makeUser({ userName: 'dev1', email: 'dev1@example.com', role: 'developer' })
        const dev2 = await makeUser({ userName: 'dev2', email: 'dev2@example.com', role: 'developer' })
        const { body: bug } = await createBug(admin.token, { assigned: 'dev1' })
        return { admin, dev1, dev2, bug }
    }

    it('lets the assigned developer respond', async () => {
        const { dev1, bug } = await setup()
        const res = await authed('patch', `/bugs/${bug._id}/devRespond`, dev1.token)
            .send({ devResponse: 'Fixed in v1.0.1' })
        expect(res.status).toBe(200)
        expect(res.body.devResponse).toBe('Fixed in v1.0.1')
    })

    it('blocks an unassigned developer and an admin', async () => {
        const { admin, dev2, bug } = await setup()
        expect((await authed('patch', `/bugs/${bug._id}/devRespond`, dev2.token).send({ devResponse: 'hi' })).status).toBe(403)
        expect((await authed('patch', `/bugs/${bug._id}/devRespond`, admin.token).send({ devResponse: 'hi' })).status).toBe(403)
    })

    it('rejects an empty response with 400', async () => {
        const { dev1, bug } = await setup()
        const res = await authed('patch', `/bugs/${bug._id}/devRespond`, dev1.token).send({ devResponse: '   ' })
        expect(res.status).toBe(400)
    })
})

// ---------- misc ----------
describe('misc', () => {
    it('GET /user/dev lists developers without password hashes', async () => {
        const { token } = await makeUser()
        await makeUser({ userName: 'dev1', email: 'dev1@example.com', role: 'developer' })
        const res = await authed('get', '/user/dev', token)
        expect(res.status).toBe(200)
        expect(res.body).toHaveLength(1)
        expect(res.body[0].password).toBeUndefined()
    })

    it('returns 404 for unknown routes and 400 for malformed JSON', async () => {
        expect((await request(app).get('/nope')).status).toBe(404)
        const res = await request(app).post('/user/signin')
            .set('Content-Type', 'application/json').send('{bad json')
        expect(res.status).toBe(400)
    })
})