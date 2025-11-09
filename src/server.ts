import dotenv from 'dotenv';
import app from './app';
import pool from './config/db';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
  console.log(`📱 React dev server: http://localhost:5173`);
  console.log(`🚀 API available at http://localhost:${PORT}/api`);
});
