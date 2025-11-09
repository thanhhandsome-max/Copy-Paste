export interface Landmark {
    id: number;
    name: string;
    description?: string | null;
    history?: string | null;
    address?: string | null;
    hours?: string | null;
    price?: string | null;
    image_url: string;
    training_images?: string[];
    folder_name?: string;
    created_at?: Date;
}
interface LandmarkInput {
    name: string;
    description?: string | null;
    history?: string | null;
    address?: string | null;
    hours?: string | null;
    price?: string | null;
    image_url: string;
    training_images?: string[] | null;
    folder_name?: string;
}
export declare const createLandmark: (data: LandmarkInput) => Promise<number>;
export declare const getAllLandmarks: () => Promise<Landmark[]>;
export declare const getLandmarkById: (id: number) => Promise<Landmark | null>;
export declare const updateLandmark: (id: number, data: Partial<LandmarkInput>) => Promise<boolean>;
export declare const deleteLandmark: (id: number) => Promise<boolean>;
export {};
//# sourceMappingURL=landmark.model.d.ts.map