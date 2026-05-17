export interface Tariff {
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

export const MOCK_TARIFFS: Tariff[] = [
    {
        id: "t1",
        provider: "Vodafone",
        providerLogoUrl:
            "https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&w=240&q=180",
        name: "GigaMobil M Super",
        price: 24.99,
        currency: "EUR",
        dataGB: 50,
        networkType: "5G Max",
        contractDurationMonths: 24,
        callsAndSms: "Unlimited Calls & SMS to all German Networks",
        euRoaming: "Included (Roam Like At Home)",
        activationFee: 0,
        description:
            "Premium high-speed data connection perfect for massive continuous 4K video streams and personal hotspot usage across Germany.",
    },
    {
        id: "t2",
        provider: "Telekom",
        providerLogoUrl:
            "https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&w=240&q=180",
        name: "MagentaMobil Basic S",
        price: 19.99,
        currency: "EUR",
        dataGB: 20,
        networkType: "5G",
        contractDurationMonths: 12,
        callsAndSms: "Unlimited Calls/SMS + Hotspot Flatrate",
        euRoaming: "Included + Switzerland allocation",
        activationFee: 19.99,
        description:
            "Unmatched network quality stability and connectivity reach across rural areas in Germany.",
    },
    {
        id: "t3",
        provider: "O2",
        providerLogoUrl:
            "https://images.unsplash.com/photo-1562408590-e32931084e23?auto=format&fit=crop&w=240&q=180",
        name: "O2 Mobile Flex Unlimited",
        price: 29.99,
        currency: "EUR",
        dataGB: 999,
        networkType: "LTE/5G",
        contractDurationMonths: 0,
        callsAndSms: "Unlimited Connectivity",
        euRoaming: "Included up to 35GB monthly limit cap",
        activationFee: 39.99,
        description:
            "Ultimate absolute freedom with zero recurring contract commitments. Terminate your subscription layer safely anytime at month-end.",
    },
];
