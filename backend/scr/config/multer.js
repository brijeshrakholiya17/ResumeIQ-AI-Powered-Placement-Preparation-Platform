import multer from "multer"
import ApiError from "../utils/ApiError.js"

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    },
    fileFilter(_req, file, cb) {
        if (file.mimetype !== "application/pdf") {
            return cb(ApiError.badRequest("Only PDF files are allowed"))
        }
        cb(null, true)
    }
})

export default upload
