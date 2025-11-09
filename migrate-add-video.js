import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ar_travel_guide'
  });
  
  try {
    console.log('🔄 Starting database migration...');
    
    // Check if video_url column exists
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM landmarks LIKE 'video_url'"
    );
    
    if (columns.length === 0) {
      console.log('➕ Adding video_url column...');
      await connection.query(
        'ALTER TABLE landmarks ADD COLUMN video_url VARCHAR(500) NULL AFTER image_url'
      );
      console.log('✅ video_url column added successfully!');
    } else {
      console.log('ℹ️  video_url column already exists');
    }
    
    // Check if training_images column exists
    const [trainingCols] = await connection.query(
      "SHOW COLUMNS FROM landmarks LIKE 'training_images'"
    );
    
    if (trainingCols.length === 0) {
      console.log('➕ Adding training_images column...');
      await connection.query(
        'ALTER TABLE landmarks ADD COLUMN training_images JSON NULL AFTER image_url'
      );
      console.log('✅ training_images column added successfully!');
    } else {
      console.log('ℹ️  training_images column already exists');
    }
    
    // Check if folder_name column exists
    const [folderCols] = await connection.query(
      "SHOW COLUMNS FROM landmarks LIKE 'folder_name'"
    );
    
    if (folderCols.length === 0) {
      console.log('➕ Adding folder_name column...');
      await connection.query(
        'ALTER TABLE landmarks ADD COLUMN folder_name VARCHAR(255) NULL'
      );
      console.log('✅ folder_name column added successfully!');
    } else {
      console.log('ℹ️  folder_name column already exists');
    }
    
    console.log('✨ Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

migrate().catch(console.error);
