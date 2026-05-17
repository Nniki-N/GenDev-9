import fs from "fs";
import path from "path";

interface InsurancePolicy {
    id: string;
    provider: string;
    name: string;
    type: "health" | "liability" | "car" | "home" | "life" | "travel";
    monthlyPremium: number;
    currency: string;
    deductible: number;
    coverageAmount: number;
    contractDurationMonths: number;
    highlights: string[];
    description: string;
}

const jsonPath = path.resolve(process.cwd(), "src/mock_data.json");
export const MOCK_POLICIES: InsurancePolicy[] = JSON.parse(
    fs.readFileSync(jsonPath, "utf-8"),
);
