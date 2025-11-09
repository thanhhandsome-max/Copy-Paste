interface IPreferences {
    // 1. Trọng số Sở thích (Kết quả từ Phần 1 Khảo sát)
    weights: {
        food_restaurant: number; // Phạm vi 0-5
        culture_attraction: number;
        nature_park: number;
        nightlife: number;
        shopping: number;
        museums: number;
        [key: string]: number; // Cho phép mở rộng thêm các loại hình dịch vụ khác
    };

    // 2. Phong cách Du lịch (Kết quả từ Phần 2 Khảo sát)
    styles: {
        fast_pace: boolean;
        slow_pace: boolean;
        quality_over_quantity: boolean;
        novelty_exploration: boolean;
        [key: string]: boolean; // Cho phép mở rộng các phong cách khác
    };

    // 3. Vector AI (Dữ liệu do mô hình AI tính toán)
    ai_vector: {
        tourism: number; // Trọng số chuẩn hóa (ví dụ: 0.0 - 1.0)
        amenity: number;
        shop: number;
        historic?: number;
        [key: string]: number | undefined; // Cho phép các key OSM khác (leisure, natural, etc.)
    };
    last_updated: Date;
}