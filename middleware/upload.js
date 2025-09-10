import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { config } from '../config/config.js';

// More flexible uploader that handles any field
export const hospitalFlexibleUploader = multer({
	storage: multer.diskStorage({
		destination: (req, file, cb) => {
			const __filename = fileURLToPath(import.meta.url);
			const __dirname = path.dirname(__filename);
			const dir = path.join(__dirname, "..", "uploads", "hospitals");
			fs.mkdirSync(dir, { recursive: true });
			cb(null, dir);
		},
		filename: (req, file, cb) => {
			crypto.randomBytes(12, (err, bytes) => {
				if (err) return cb(err);
				const ext = path.extname(file.originalname);
				const filename = `${file.fieldname}_${bytes.toString("hex")}${ext}`;
				
				// Store path for DB
				if (!req.savedFiles) req.savedFiles = {};
				const savedPath = `/uploads/hospitals/${filename}`;
				
				// Handle multiple files for gallery
				if (file.fieldname === 'gallery') {
					if (!Array.isArray(req.savedFiles.gallery)) {
						req.savedFiles.gallery = [];
					}
					req.savedFiles.gallery.push(savedPath);
				} else {
					req.savedFiles[file.fieldname] = savedPath;
				}
				
				cb(null, filename);
			});
		}
	}),
	fileFilter: (req, file, cb) => {
		// Only process image files
		if (file.mimetype.startsWith('image/')) {
			cb(null, true);
		} else {
			cb(null, false);
		}
	},
	limits: {
		fileSize: 20 * 1024 * 1024 // 20MB
	}
});

export default {
	hospitalFlexibleUploader
};
