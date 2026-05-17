export interface Flight {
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
export const MOCK_SEAT_MAPS: Record<string, string[]> = {
    f1: [
        "1A (Window - Premium)",
        "1B (Aisle)",
        "4C (Aisle)",
        "12A (Exit Row)",
        "22F (Window)",
    ],
    f2: ["17B", "18C", "19D"],
};

export const MOCK_FLIGHTS: Flight[] = [
    {
        id: "f1",
        airline: "Lufthansa",
        airlineLogoUrl:
            "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=240&q=180",
        departure: "Munich",
        arrival: "Berlin",
        departureTime: "10:30",
        arrivalTime: "11:45",
        duration: "1h 15m",
        price: 150,
        currency: "EUR",
        cabinClass: "Economy",
        aircraft: "Airbus A320neo",
        baggageAllowance: "1x 23kg Checked bag, 1x 8kg Carry-on",
    },
    {
        id: "f2",
        airline: "Ryanair",
        airlineLogoUrl:
            "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=240&q=180",
        departure: "Munich",
        arrival: "Berlin",
        departureTime: "06:15",
        arrivalTime: "07:35",
        duration: "1h 20m",
        price: 49,
        currency: "EUR",
        cabinClass: "Economy Basic",
        aircraft: "Boeing 737-800",
        baggageAllowance: "1x Small personal item fits under seat",
    },
    {
        id: "f3",
        airline: "Eurowings",
        airlineLogoUrl:
            "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=240&q=180",
        departure: "Frankfurt",
        arrival: "Mallorca",
        departureTime: "14:20",
        arrivalTime: "16:30",
        duration: "2h 10m",
        price: 119,
        currency: "EUR",
        cabinClass: "Smart Class",
        aircraft: "Airbus A321",
        baggageAllowance: "1x 23kg Checked bag, 1x Overhead trolley bag",
    },
];
