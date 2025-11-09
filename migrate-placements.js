const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ar_travel_guide'
  });

  try {
    console.log('🔧 Running AR Placement migrations...');

    // Create ai_models table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS ai_models (
        model_id INT AUTO_INCREMENT PRIMARY KEY,
        model_name VARCHAR(255) NOT NULL COMMENT 'Tên model (vd: MobileNetV2_box_detector)',
        asset_bundle_url VARCHAR(500) COMMENT 'URL bundle của model trên cloud/CDN',
        trigger_type VARCHAR(50) COMMENT 'Loại trigger: image, object, marker',
        trigger_key VARCHAR(255) COMMENT 'Key để trigger (tên class, marker ID)',
        is_chat_enabled BOOLEAN DEFAULT FALSE COMMENT 'Có bật chat AI không',
        chat_personality_prompt TEXT COMMENT 'Personality prompt cho AI chat',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Bảng lưu thông tin AI models'
    `);
    console.log('✅ ai_models table created');

    // Create placed_content table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS placed_content (
        placement_id BIGINT AUTO_INCREMENT PRIMARY KEY,
        model_id INT NOT NULL COMMENT 'ID của model được sử dụng',
        device_uuid VARCHAR(255) NOT NULL COMMENT 'UUID thiết bị của user',
        latitude DECIMAL(10, 8) COMMENT 'Vĩ độ GPS',
        longitude DECIMAL(11, 8) COMMENT 'Kinh độ GPS',
        transform_json JSON COMMENT 'Transform (position, rotation, scale) của object AR',
        image_url VARCHAR(500) COMMENT 'URL ảnh chụp màn hình AR',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_device (device_uuid),
        INDEX idx_location (latitude, longitude),
        INDEX idx_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Lưu các placement AR của users'
    `);
    console.log('✅ placed_content table created');

    // Create chat_history table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS chat_history (
        message_id BIGINT AUTO_INCREMENT PRIMARY KEY,
        placement_id BIGINT NOT NULL COMMENT 'ID placement liên quan',
        device_uuid VARCHAR(255) NOT NULL COMMENT 'UUID thiết bị',
        role VARCHAR(20) NOT NULL COMMENT 'user hoặc assistant',
        message_content TEXT NOT NULL COMMENT 'Nội dung tin nhắn',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_placement (placement_id),
        INDEX idx_device (device_uuid)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Lịch sử chat với AI'
    `);
    console.log('✅ chat_history table created');

    // Create content_reports table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS content_reports (
        report_id BIGINT AUTO_INCREMENT PRIMARY KEY,
        placement_id BIGINT NOT NULL COMMENT 'ID placement bị báo cáo',
        reporting_device_uuid VARCHAR(255) NOT NULL COMMENT 'UUID thiết bị báo cáo',
        reason_code VARCHAR(50) COMMENT 'Mã lý do: spam, inappropriate, offensive, etc',
        notes TEXT COMMENT 'Ghi chú thêm từ người báo cáo',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_placement (placement_id),
        INDEX idx_reason (reason_code)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Báo cáo nội dung vi phạm'
    `);
    console.log('✅ content_reports table created');

    // Insert sample AI models
    const [existing] = await connection.execute('SELECT COUNT(*) as count FROM ai_models');
    if (existing[0].count === 0) {
      await connection.execute(`
        INSERT INTO ai_models (model_name, trigger_type, trigger_key, is_chat_enabled, chat_personality_prompt) 
        VALUES 
        ('Box Detector V1', 'object', 'box1', TRUE, 'Bạn là trợ lý AI thông minh, nhiệt tình và thân thiện. Hãy trả lời ngắn gọn, dễ hiểu.'),
        ('Box Detector V2', 'object', 'box2', FALSE, NULL)
      `);
      console.log('✅ Sample AI models inserted');
    }

    console.log('🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await connection.end();
  }
}

migrate();
