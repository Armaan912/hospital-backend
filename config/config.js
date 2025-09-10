export const config = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  MONGODB_URI: process.env.MONGO_URI || 'mongodb+srv://armaanjain425:AssK2TlmGiPDC3F8@mycluster.ed9m4lc.mongodb.net/hospitalDB',
  
  JWT_SECRET: process.env.JWT_SECRET || 'hospital_jwt_secret_key_2024',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '24h',
  
  UPLOAD_BASE_PATH: 'uploads',
  UPLOAD_MAX_FILE_SIZE: 20 * 1024 * 1024,
  
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'https://hospital-frontend-neon-ten.vercel.app'
};
