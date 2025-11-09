-- Add video_url column to landmarks table
ALTER TABLE landmarks 
ADD COLUMN video_url VARCHAR(500) NULL AFTER image_url;

-- Add training_images column if not exists
ALTER TABLE landmarks 
ADD COLUMN training_images JSON NULL AFTER image_url;

-- Add folder_name column if not exists
ALTER TABLE landmarks 
ADD COLUMN folder_name VARCHAR(255) NULL AFTER training_images;

-- Update existing records to have empty JSON array for training_images if NULL
UPDATE landmarks 
SET training_images = JSON_ARRAY() 
WHERE training_images IS NULL;
