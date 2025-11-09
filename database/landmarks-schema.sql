-- Bảng landmarks (địa danh)
CREATE TABLE IF NOT EXISTS landmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    history TEXT,
    address VARCHAR(500),
    hours VARCHAR(255),
    price VARCHAR(100),
    image_url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Index cho tìm kiếm
CREATE INDEX idx_landmark_name ON landmarks(name);
