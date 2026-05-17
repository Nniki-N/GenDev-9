import fs from "fs";
import path from "path";

interface HotelRoom {
    type: string;
    pricePerNight: number;
    description: string;
    features: string[];
}

interface HotelReview {
    author: string;
    rating: number;
    text: string;
    date: string;
}

interface Hotel {
    id: string;
    name: string;
    city: string;
    pricePerNight: number;
    currency: string;
    rating: number;
    reviewCount: number;
    imageUrl: string;
    description: string;
    amenities: string[];
    address: string;
    rooms: HotelRoom[];
    reviews: HotelReview[];
}

export const MOCK_HOTEL_BOOKINGS: Record<string, any> = {};

const jsonPath = path.resolve(process.cwd(), "src/mock_data.json");
export const MOCK_HOTELS: Hotel[] = JSON.parse(
    fs.readFileSync(jsonPath, "utf-8"),
);
