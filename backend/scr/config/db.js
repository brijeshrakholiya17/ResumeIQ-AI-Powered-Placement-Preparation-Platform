import mongoose from "mongoose"
import env from "./env.js"

const connectDB = async () => {
    try {
        await mongoose.connect(env.mongoUrl)
        console.log(`Database connected: ${mongoose.connection.host}`)

        mongoose.connection.on("disconnected", () => {
            console.log("Database disconnected")
        })
    } catch (error) {
        console.error("Database connection failed:", error)
        process.exit(1)
    }
}


export default connectDB