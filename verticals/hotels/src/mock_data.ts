export interface HotelRoom {
    type: string;
    pricePerNight: number;
    description: string;
    features: string[];
}

export interface HotelReview {
    author: string;
    rating: number;
    text: string;
    date: string;
}

export interface Hotel {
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

export const MOCK_HOTELS: Hotel[] = [
    {
        id: "h1",
        name: "Vier Jahreszeiten Kempinski München",
        city: "Munich",
        pricePerNight: 145,
        currency: "EUR",
        rating: 4.0,
        reviewCount: 380,
        imageUrl:
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
        description: `Das Hotel Vier Jahreszeiten Kempinski München überzeugt durch seine zentrale Lage in der bayerischen Landeshauptstadt. Nur wenige Schritte vom berühmten Hofbräuhaus und nur 7 Gehminuten vom Marienplatz entfernt, ist es der ideale Ausgangspunkt für Erkundungen. In der Nähe befinden sich auch der Viktualienmarkt und das Bier- und Oktoberfestmuseum, die beide nur 0,5 km entfernt sind. Das luxuriöse Hotel bietet eine Vielzahl an Annehmlichkeiten, darunter eine 24-Stunden-Rezeption, ein Businesscenter und ein Innenpool.

Die 297 individuell gestalteten Zimmer des Hotels bieten eine komfortable Atmosphäre. Gäste können zwischen verschiedenen Optionen wählen, die unter anderem einen Arbeitsbereich für Laptop-Nutzung, eine Klimaanlage, WLAN und Flachbildfernseher umfassen. Einige Zimmer verfügen zudem über eine eigene Küche und eine übergroße Badewanne.

Für die Freizeitgestaltung stehen zahlreiche Wellnessangebote zur Verfügung. Dazu gehören Massagen, Gesichtsbehandlungen und ein umfangreiches Spa-Angebot. Ein Fitnessbereich ist rund um die Uhr geöffnet, und es gibt auch einen Friseur- und Schönheitssalon. Das Hotel ist haustierfreundlich und bietet spezielle Dienstleistungen für Familien.

In gastronomischer Hinsicht können Gäste den Tag an der Bar oder Lounge ausklingen lassen. Täglich wird ein Frühstücksbuffet angeboten, das gegen Gebühr von 06:30 Uhr bis 10:30 Uhr serviert wird.

Für Reisende sind die Bayerische Staatskanzlei und die Bayerische Staatsoper in unmittelbarer Nähe gut erreichbar. Der Flughafen München liegt 28,3 km entfernt, während der Münchner Hauptbahnhof nur 2 km vom Hotel entfernt ist.

Paare schätzen die Lage besonders – sie haben diese mit 9,9 für einen Aufenthalt zu zweit bewertet.`,
        amenities: [
            "Innenpool",
            "Sauna",
            "Fitness",
            "24-Stunden-Rezeption",
            "Wäscheservice",
            "Bar",
            "WLAN im Zimmer",
            "Businessausstattung",
            "Klimaanlage",
        ],
        address: "Maximilianstraße 15, 80539 München",
        rooms: [
            {
                type: "Superior Zimmer",
                pricePerNight: 445,
                description:
                    "Lassen Sie den Lärm der Stadt hinter sich in den hellen, lichtdurchfluteten Superior Zimmern mit Blick auf den Innenhof. Die lichtdurchfluteten Superior Zimmer bestechen durch luxuriöses Design und zeitlose Eleganz. Die ruhige Lage zum Innenhof sowie die in warmen Farben gehaltene Einrichtung machen diese Kategorie zum perfekten Rückzugsort während Ihres Aufenthalts in München.",
                features: ["Klimaanlage", "Minibar", "Nicht-Raucher", "Tresor"],
            },
            {
                type: "Grand Deluxe Zimmer",
                pricePerNight: 526,
                description: `Genießen Sie exquisiten Komfort in unseren geräumigen Grand Deluxe Zimmern im historischen Teil mit Blick auf die ruhige Seitenstraße. Die Tapetendrucke mit Motiven aus München und beeindruckenden bayerischen Landschaften sind typisch für das Hotel Vier Jahreszeiten Kempinski München. Bitte beachten Sie, dass es sich bei den auf der Website gezeigten Bildern um Beispiele handelt. Der Stil des Zimmers kann variieren.

Bettengröße: King Bett (180 cm x 200 cm)`,
                features: [
                    "Klimaanlage",
                    "Minibar",
                    "Nicht-Raucher",
                    "Tresor",
                    "Dusche",
                    "Babybett erlaubt",
                ],
            },
        ],
        reviews: [],
    },
    {
        id: "h2",
        name: "Leonardo Hotel Munich City Olympiapark",
        city: "Munich",
        pricePerNight: 96,
        currency: "EUR",
        rating: 4.5,
        reviewCount: 185,
        imageUrl:
            "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
        description: `Das Leonardo Hotel Munich City Olympiapark bietet einen modernen und komfortablen Aufenthalt in einer idealen Lage für Geschäftsreisende und Städtereisende. Die gut ausgestatteten Zimmer sind mit zeitgemäßen Annehmlichkeiten versehen, darunter WLAN und Klimaanlage. Die angenehme Atmosphäre des Hotels sorgt dafür, dass sich Gäste rundum wohlfühlen. Zu den weiteren Annehmlichkeiten zählen eine 24-Stunden-Rezeption, ein Businesscenter, eine Bar sowie Parkmöglichkeiten vor Ort.

Die Zimmer im Leonardo Hotel Munich City Olympiapark bieten verschiedene Optionen, darunter Dusche, eigenes Badezimmer, Flachbild-TV und Satelliten-TV. Einige Zimmer sind zudem mit Klimaanlage und WLAN ausgestattet, um den Aufenthalt so angenehm wie möglich zu gestalten.

Das Hotel ist besonders für Städtereisen geeignet und bietet eine Vielzahl von Annehmlichkeiten. Gäste können die Bar/Lounge nutzen, um den Tag bei einem Drink ausklingen zu lassen. Ein Frühstücksbuffet wird täglich gegen Gebühr angeboten, und die gemütliche Bistro Bar lädt nach einem ereignisreichen Tag zum Entspannen ein.

In der Umgebung des Hotels befinden sich zahlreiche Sehenswürdigkeiten. Der Augustinerkeller und die BMW Welt sind jeweils nur 2 km entfernt und bieten interessante Erlebnisse für Besucher. Für Reisende sind auch der Flughafen München in 28 km Entfernung sowie der Münchner Hauptbahnhof, der nur 2,3 km entfernt ist, gut erreichbar.

Paare schätzen die Lage besonders – sie haben diese mit 8,7 für einen Aufenthalt zu zweit bewertet.
Beliebte`,
        amenities: [
            "24-Stunden-Rezeption",
            "Wäscheservice",
            "WLAN im Zimmer",
            "Businessausstattung",
            "Klimaanlage",
            "Bar",
            "Tee- und Kaffeezubereiter",
        ],
        address: "Dachauer Str. 199, 80637 München, Deutschland",
        rooms: [
            {
                type: "Comfort Room",
                pricePerNight: 96,
                description: "",
                features: [
                    "Partly with balcony/terrace",
                    "Work Desk",
                    "Double bed or twin beds",
                ],
            },
            {
                type: "Superior Room",
                pricePerNight: 112,
                description:
                    "Stylish 22m² room featuring local artwork and premium city soundproofing.",
                features: [
                    "Partly with balcony/terrace",
                    "Work Desk",
                    "Double bed or twin beds",
                ],
            },
        ],
        reviews: [
            {
                author: "Jonas M.",
                rating: 4.0,
                text: "Super cool design elements and helpful staff. Rooms are on the smaller side but perfectly optimized.",
                date: "2026-03-20",
            },
        ],
    },
    {
        id: "h4",
        name: "Leo Olympiapark Hotel",
        city: "Munich",
        pricePerNight: 196,
        currency: "EUR",
        rating: 4.5,
        reviewCount: 185,
        imageUrl:
            "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
        description: `Das Leonardo Hotel Munich City Olympiapark bietet einen modernen und komfortablen Aufenthalt in einer idealen Lage für Geschäftsreisende und Städtereisende. Die gut ausgestatteten Zimmer sind mit zeitgemäßen Annehmlichkeiten versehen, darunter WLAN und Klimaanlage. Die angenehme Atmosphäre des Hotels sorgt dafür, dass sich Gäste rundum wohlfühlen. Zu den weiteren Annehmlichkeiten zählen eine 24-Stunden-Rezeption, ein Businesscenter, eine Bar sowie Parkmöglichkeiten vor Ort.

Die Zimmer im Leonardo Hotel Munich City Olympiapark bieten verschiedene Optionen, darunter Dusche, eigenes Badezimmer, Flachbild-TV und Satelliten-TV. Einige Zimmer sind zudem mit Klimaanlage und WLAN ausgestattet, um den Aufenthalt so angenehm wie möglich zu gestalten.

Das Hotel ist besonders für Städtereisen geeignet und bietet eine Vielzahl von Annehmlichkeiten. Gäste können die Bar/Lounge nutzen, um den Tag bei einem Drink ausklingen zu lassen. Ein Frühstücksbuffet wird täglich gegen Gebühr angeboten, und die gemütliche Bistro Bar lädt nach einem ereignisreichen Tag zum Entspannen ein.

In der Umgebung des Hotels befinden sich zahlreiche Sehenswürdigkeiten. Der Augustinerkeller und die BMW Welt sind jeweils nur 2 km entfernt und bieten interessante Erlebnisse für Besucher. Für Reisende sind auch der Flughafen München in 28 km Entfernung sowie der Münchner Hauptbahnhof, der nur 2,3 km entfernt ist, gut erreichbar.

Paare schätzen die Lage besonders – sie haben diese mit 8,7 für einen Aufenthalt zu zweit bewertet.
Beliebte`,
        amenities: [
            "24-Stunden-Rezeption",
            "Wäscheservice",
            "WLAN im Zimmer",
            "Businessausstattung",
            "Klimaanlage",
            "Bar",
            "Tee- und Kaffeezubereiter",
        ],
        address: "Dachauer Str. 199, 80637 München, Deutschland",
        rooms: [
            {
                type: "Comfort Room",
                pricePerNight: 96,
                description: "",
                features: [
                    "Partly with balcony/terrace",
                    "Work Desk",
                    "Double bed or twin beds",
                ],
            },
            {
                type: "Superior Room",
                pricePerNight: 112,
                description:
                    "Stylish 22m² room featuring local artwork and premium city soundproofing.",
                features: [
                    "Partly with balcony/terrace",
                    "Work Desk",
                    "Double bed or twin beds",
                ],
            },
        ],
        reviews: [
            {
                author: "Jonas M.",
                rating: 4.0,
                text: "Super cool design elements and helpful staff. Rooms are on the smaller side but perfectly optimized.",
                date: "2026-03-20",
            },
        ],
    },
    {
        id: "h3",
        name: "Titanic Chaussee Berlin",
        city: "Berlin",
        pricePerNight: 65,
        currency: "EUR",
        rating: 3.9,
        reviewCount: 420,
        imageUrl:
            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
        description: `Das TITANIC Chaussee Berlin überzeugt durch seine zentrale Lage in der Hauptstadt. Nur 10 Gehminuten entfernt befinden sich BeachMitte & MountMitte sowie die Charité. Zu den weiteren Sehenswürdigkeiten in der Nähe zählen der Friedrichstadt-Palast in 1,1 km und die Museumsinsel in 1,7 km Entfernung. Das Hotel bietet eine luxuriöse Atmosphäre und ist ideal für Reisende, die Komfort und Bequemlichkeit suchen.

Das Hotel verfügt über 389 klimatisierte Zimmer, die mit Annehmlichkeiten wie einer Minibar und einem Flachbildfernseher ausgestattet sind. Einige Zimmer bieten zudem einen Arbeitsbereich, der sich gut für die Nutzung eines Laptops eignet. Die Badezimmer sind mit kostenlosen Toilettenartikeln und Haartrocknern ausgestattet. WLAN ist in den Zimmern verfügbar, ebenso wie Satellitenfernsehen.

Für Entspannung und Freizeitaktivitäten stehen den Gästen ein Wellnessbereich mit Dampfbad, Massagen und Sauna zur Verfügung. Das Fitnesscenter und der Innenpool laden ebenfalls zur aktiven Erholung ein. Das Hotel bietet zudem eine 24-Stunden-Rezeption, einen Concierge-Service und einen Bankettsaal für Veranstaltungen. Parkmöglichkeiten sind vor Ort vorhanden, können jedoch kostenpflichtig sein.

Kulinarisch verwöhnt das Hotel seine Gäste in einem der drei Restaurants, darunter das Pascarella, wo exquisite Speisen serviert werden. Den Tag können Sie bei einem Drink an der Bar oder Lounge ausklingen lassen. Ein Frühstücksbuffet wird unter der Woche von 06:30 bis 10:30 Uhr und am Wochenende von 06:30 bis 11:00 Uhr gegen Gebühr angeboten.

Für Reisende sind zahlreiche Sehenswürdigkeiten gut erreichbar. Das Bode-Museum liegt 1,4 km entfernt, während das Bundeskanzleramt in 1,6 km Entfernung zu finden ist. Auch die Verkehrsanbindung ist optimal: Der Bahnhof Berlin Friedrichstraße ist 1,4 km und der Berlin Hauptbahnhof nur 1,1 km entfernt.

Paare schätzen die Lage besonders – sie haben diese mit 9,2 für einen Aufenthalt zu zweit bewertet.
`,
        amenities: [
            "Fitness",
            "24-Stunden-Rezeption",
            "Wäscheservice",
            "WLAN im Zimmer",
            "Businessausstattung",
            "Klimaanlage",
            "Restaurant",
            "Bar",
            "Tee- und Kaffeezubereiter",
            "Safe im Zimmer",
        ],
        address: "Chausseestraße 30, 10115 Berlin, Deutschland",
        rooms: [
            {
                type: "Classic Zimmer",
                pricePerNight: 109,
                description:
                    "Blick auf die Stadt oder den Innenhof • 1 King-Size Doppelbett oder 2 Einzelbetten • Zustellbetten verfügbar: 0 • Kinderbetten verfügbar: 1",
                features: [
                    "Klimaanlage",
                    "Teppichboden",
                    "Kostenlose Pflegeprodukte",
                    "Gratis Wi-Fi",
                ],
            },
        ],
        reviews: [
            {
                author: "Sarah L.",
                rating: 3.5,
                text: "Basic but clean. Excellent value for money considering the phenomenal riverfront views.",
                date: "2026-02-14",
            },
        ],
    },
];
