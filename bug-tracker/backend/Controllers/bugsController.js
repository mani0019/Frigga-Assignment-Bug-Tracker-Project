import mongoose from 'mongoose'
import Bug from '../Model/BugModel.js'

// Fields a client is allowed to set when creating/editing a bug.
// creator, isResolved and devResponse are deliberately excluded.
const EDITABLE_FIELDS = ['title', 'version', 'priority', 'steps', 'details', 'assigned']

const pickEditable = (body = {}) =>
    Object.fromEntries(EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]))

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id)

// Loads the bug and answers 404 itself; returns null if it already responded.
const findBugOr404 = async (id, res) => {
    if (!isValidId(id)) {
        res.status(404).json({ message: 'No BugIssue found!' })
        return null
    }
    const bug = await Bug.findById(id)
    if (!bug) {
        res.status(404).json({ message: 'No BugIssue found!' })
        return null
    }
    return bug
}

const isCreator = (bug, req) => bug.creator === String(req.userId)

export const getBugs = async (req, res) => {
    try {
        const bugs = await Bug.find()
        res.status(200).json(bugs)
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const createBug = async (req, res) => {
    if (req.userRole !== 'admin')
        return res.status(403).json({ message: 'Only admins can report bugs' })

    try {
        const newBug = new Bug({
            ...pickEditable(req.body),
            creator: req.userId,
            name: req.userName,
        })
        await newBug.save()
        res.status(201).json(newBug)
    } catch (error) {
        if (error.name === 'ValidationError')
            return res.status(400).json({ message: error.message })
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const updateBug = async (req, res) => {
    try {
        const bug = await findBugOr404(req.params.id, res)
        if (!bug) return
        if (!isCreator(bug, req))
            return res.status(403).json({ message: 'Only the creator can edit this bug' })

        bug.set(pickEditable(req.body))
        await bug.save() // runs schema validators
        res.json(bug)
    } catch (error) {
        if (error.name === 'ValidationError')
            return res.status(400).json({ message: error.message })
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const deleteBug = async (req, res) => {
    try {
        const bug = await findBugOr404(req.params.id, res)
        if (!bug) return
        if (!isCreator(bug, req))
            return res.status(403).json({ message: 'Only the creator can delete this bug' })

        await bug.deleteOne()
        res.json({ message: 'Bug Issue Deleted successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const resolveBug = async (req, res) => {
    try {
        const bug = await findBugOr404(req.params.id, res)
        if (!bug) return
        if (!isCreator(bug, req))
            return res.status(403).json({ message: 'Only the creator can resolve this bug' })

        bug.isResolved = !bug.isResolved
        await bug.save()
        res.json(bug)
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}

export const devRespond = async (req, res) => {
    const { devResponse } = req.body
    if (typeof devResponse !== 'string' || devResponse.trim() === '')
        return res.status(400).json({ message: 'Response cannot be empty' })

    try {
        const bug = await findBugOr404(req.params.id, res)
        if (!bug) return
        if (req.userRole !== 'developer' || bug.assigned !== req.userName)
            return res.status(403).json({ message: 'Only the assigned developer can respond' })

        bug.devResponse = devResponse.trim()
        await bug.save()
        res.json(bug)
    } catch (error) {
        res.status(500).json({ message: 'Something went wrong' })
    }
}   