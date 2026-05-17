import { useEffect, useState } from "react";

declare global {
    interface Window {
        openai?: {
            toolOutput?: unknown;
            toolInput?: unknown;
            callTool?: (
                name: string,
                args: Record<string, unknown>,
            ) => Promise<unknown>;
        };
    }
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
}

interface HotelData {
    city: string;
    hotels: Hotel[];
}

function isHotelData(value: unknown): value is HotelData {
    if (!value || typeof value !== "object") return false;
    const v = value as Record<string, unknown>;
    return typeof v.city === "string" && Array.isArray(v.hotels);
}

function useHotelData(): HotelData | null {
    const [data, setData] = useState<HotelData | null>(() => {
        const initial = window.openai?.toolOutput;
        return isHotelData(initial) ? initial : null;
    });

    useEffect(() => {
        const onMessage = (event: MessageEvent) => {
            if (event.source !== window.parent) return;
            const msg = event.data;
            if (!msg || msg.jsonrpc !== "2.0") return;
            if (msg.method !== "ui/notifications/tool-result") return;
            const sc = msg.params?.structuredContent;
            if (isHotelData(sc)) setData(sc);
        };

        const onSetGlobals = (event: Event) => {
            const ce = event as CustomEvent<{
                globals: Record<string, unknown>;
            }>;
            const sc =
                ce.detail?.globals?.toolOutput ?? window.openai?.toolOutput;
            if (isHotelData(sc)) setData(sc);
        };

        window.addEventListener("message", onMessage, { passive: true });
        window.addEventListener("openai:set_globals", onSetGlobals, {
            passive: true,
        });

        return () => {
            window.removeEventListener("message", onMessage);
            window.removeEventListener("openai:set_globals", onSetGlobals);
        };
    }, []);

    return data;
}

function stars(rating5: number): string {
    const full = Math.round(rating5);
    return "★".repeat(full) + "☆".repeat(Math.max(0, 5 - full));
}

function HotelCard({ hotel }: { hotel: Hotel }) {
    const [imageError, setImageError] = useState(false);

    const handleDetails = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.parent.postMessage(
            {
                jsonrpc: "2.0",
                method: "ui/message",
                params: {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `Show me details for hotel ${hotel.id} (${hotel.name})`,
                        },
                    ],
                },
            },
            "*",
        );
    };

    const handleBook = (e: React.MouseEvent) => {
        e.stopPropagation();
        window.parent.postMessage(
            {
                jsonrpc: "2.0",
                method: "ui/message",
                params: {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `Show room options for hotel ${hotel.id} (${hotel.name})`,
                        },
                    ],
                },
            },
            "*",
        );
    };

    const fallbackSvgBackground =
        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23e5e7eb'/><path d='M30 70 L50 40 L70 70 Z' fill='%239ca3af'/><circle cx='65' cy='35' r='6' fill='%239ca3af'/></svg>";

    return (
        <div className="flex-none w-[240px] rounded-xl overflow-hidden bg-white border border-gray-200 shadow-sm flex flex-col">
            <div className="w-full aspect-square relative bg-gray-200 shrink-0">
                <img
                    src={imageError ? fallbackSvgBackground : hotel.imageUrl}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                />
            </div>

            <div className="p-3 flex flex-col flex-grow justify-between gap-3">
                <div>
                    <h3 className="font-bold text-sm text-black line-clamp-1 mb-0.5">
                        {hotel.name}
                    </h3>

                    <p className="text-xs text-black line-clamp-1 mb-1">
                        {hotel.address}
                    </p>

                    <div className="flex items-center gap-1 text-xs text-black">
                        <span className="tracking-wider font-bold">
                            {stars(hotel.rating)}
                        </span>
                        <span className="font-bold">
                            ({hotel.rating.toFixed(1)})
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 shrink-0">
                    <button
                        onClick={handleDetails}
                        className="py-2 px-1 text-center bg-white hover:bg-black hover:text-white text-black text-xs font-bold rounded-lg border border-black transition-colors cursor-pointer"
                    >
                        Mehr Infos
                    </button>
                    <button
                        onClick={handleBook}
                        className="py-2 px-1 text-center bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                        Buchen
                    </button>
                </div>
            </div>
        </div>
    );
}

export function HotelResults() {
    const data = useHotelData();

    if (!data) {
        return (
            <div className="flex items-center justify-center p-8 text-black text-sm bg-transparent">
                Suche nach Hotels...
            </div>
        );
    }

    if (data.hotels.length === 0) {
        return (
            <div className="flex items-center justify-center p-8 text-black text-sm bg-transparent">
                Keine Hotels gefunden.
            </div>
        );
    }

    const isSingleCard = data.hotels.length === 1;

    return (
        <div className="w-full bg-transparent py-2">
            <div
                className={`flex gap-4 px-4 pb-2 overflow-x-auto scrollbar-none snap-x ${
                    isSingleCard ? "justify-center" : "justify-start"
                }`}
            >
                {data.hotels.map((hotel) => (
                    <div key={hotel.id} className="snap-align-start">
                        <HotelCard hotel={hotel} />
                    </div>
                ))}
            </div>
        </div>
    );
}
