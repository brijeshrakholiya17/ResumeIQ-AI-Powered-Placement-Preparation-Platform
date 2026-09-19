import express from "express"
import mongoose from "mongoose"

const router = express.Router()

router.get('/', (req, res) => {
    const state = ["disconnected", "connected", "connecting", "disconnecting"]
    res.json({
        status: "ok",
        uptime: process.uptime(),
        db: state[mongoose.connection.readyState] || "unknown",
        timeStamp: new Date().toString()
    })
})

export default router