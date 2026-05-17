import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

interface Flight {
    id: string;
    airline: string;
    airlineLogoUrl: string;
    departure: string;
    arrival: string;
    departureTime: string;
    arrivalTime: string;
    duration: string;
    price: number;
    currency: string;
    cabinClass: string;
    aircraft: string;
    baggageAllowance: string;
}

export const MOCK_FLIGHT_BOOKINGS: Record<string, any> = {};

const jsonPath = path.resolve(process.cwd(), "src/mock_data.json");
const parsedData = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));

export const MOCK_SEAT_MAPS: Record<string, string[]> = parsedData.seatMaps;
export const MOCK_FLIGHTS: Flight[] = parsedData.flights;
