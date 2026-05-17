export interface InsurancePolicy {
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

export const MOCK_ORDERS: Record<string, unknown> = {};

export const MOCK_POLICIES: InsurancePolicy[] = [
    {
        id: "ins-001",
        provider: "Allianz",
        name: "PrivatSchutz Kompakt",
        type: "liability",
        monthlyPremium: 6.49,
        currency: "EUR",
        deductible: 0,
        coverageAmount: 10_000_000,
        contractDurationMonths: 12,
        highlights: [
            "Up to €10M personal liability coverage",
            "Includes damage to rented property",
            "Family members covered at no extra cost",
        ],
        description:
            "Comprehensive personal liability protection for individuals and families. Covers accidental damage to third-party property and personal injury claims.",
    },
    {
        id: "ins-002",
        provider: "HUK-COBURG",
        name: "HausRat Klassik",
        type: "home",
        monthlyPremium: 11.99,
        currency: "EUR",
        deductible: 150,
        coverageAmount: 80_000,
        contractDurationMonths: 12,
        highlights: [
            "Covers fire, water, theft, and storm damage",
            "Bicycle theft included up to €1,000",
            "24/7 emergency assistance hotline",
        ],
        description:
            "Household contents insurance protecting your belongings against the most common risks. Ideal for renters and homeowners alike.",
    },
    {
        id: "ins-003",
        provider: "TK",
        name: "TK Premium Zusatz",
        type: "health",
        monthlyPremium: 34.9,
        currency: "EUR",
        deductible: 0,
        coverageAmount: 500_000,
        contractDurationMonths: 0,
        highlights: [
            "Private room in hospital (Chefarztbehandlung)",
            "Dental prosthetics up to 80% reimbursement",
            "Vision aids every two years",
        ],
        description:
            "Supplemental health insurance on top of statutory coverage. Bridges the gap for dental, vision, and hospital comfort services.",
    },
    {
        id: "ins-004",
        provider: "DEVK",
        name: "ReiseSchutz Plus",
        type: "travel",
        monthlyPremium: 4.2,
        currency: "EUR",
        deductible: 0,
        coverageAmount: 30_000,
        contractDurationMonths: 12,
        highlights: [
            "Annual worldwide trip cancellation coverage",
            "Medical evacuation up to €30,000",
            "Covers trips up to 42 days per journey",
        ],
        description:
            "Annual travel insurance for frequent travelers. Includes trip cancellation, medical expenses abroad, and emergency repatriation.",
    },
];
