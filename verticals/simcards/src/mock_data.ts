import fs from "fs";
import path from "path";

interface Tariff {
    id: string;
    provider: string;
    providerLogoUrl: string;
    name: string;
    price: number;
    currency: string;
    dataGB: number;
    networkType: string;
    contractDurationMonths: number;
    callsAndSms: string;
    euRoaming: string;
    activationFee: number;
    description: string;
}

export const MOCK_ORDERS: Record<string, any> = {};

const jsonPath = path.resolve(process.cwd(), "src/mock_data.json");
export const MOCK_TARIFFS: Tariff[] = JSON.parse(
    fs.readFileSync(jsonPath, "utf-8"),
);
