// Mock data centralizado.
// Cuando conectemos Supabase, basta con sustituir este modulo por queries reales
// y el resto de la app sigue funcionando porque importa de aqui.

export type EventCategory = {
  id: string;
  name: string; // "Junior", "Senior", "Mayors"
  minAge: number;
  maxAge: number;
};

export type EventStatus = "draft" | "published" | "closed" | "completed";

export type Event = {
  id: string;
  slug: string;
  name: string;
  organizerName: string;
  date: string; // ISO
  location: string;
  state: string; // estado/region
  distanceKm: number;
  discipline: "trail" | "ruta" | "caminata";
  description: string;
  priceVes: number; // bolivares
  priceUsd: number;
  maxParticipants: number;
  registeredCount: number;
  coverImageUrl: string;
  status: EventStatus;
  categories: EventCategory[];
  includes: string[];
};

// Categorias estandar atletismo VE
export const STANDARD_CATEGORIES: EventCategory[] = [
  { id: "junior", name: "Junior", minAge: 16, maxAge: 19 },
  { id: "senior", name: "Senior", minAge: 20, maxAge: 39 },
  { id: "mayors", name: "Mayors", minAge: 40, maxAge: 99 },
];

// Evento de prueba: el cliente cero real
export const MOCK_EVENTS: Event[] = [
  {
    id: "evt_001",
    slug: "ruta-cataratas-rio-hueque-2026",
    name: "Ruta Cataratas Rio Hueque 2026",
    organizerName: "Falcon Trail Runners",
    date: "2026-03-15T07:00:00.000Z",
    location: "Cabure, Sierra de San Luis",
    state: "Falcon",
    distanceKm: 8,
    discipline: "trail",
    description:
      "Caminata-trail de 8K por la ruta de las cataratas del rio Hueque. Recorrido tecnico pero accesible para principiantes. Incluye hidratacion en ruta, dorsal personalizado y almuerzo opcional al finalizar.",
    priceVes: 250,
    priceUsd: 12,
    maxParticipants: 100,
    registeredCount: 23,
    coverImageUrl:
      "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200&q=80",
    status: "published",
    categories: STANDARD_CATEGORIES,
    includes: [
      "Hidratacion en ruta",
      "Dorsal personalizado con QR",
      "Medalla finisher",
      "Seguro deportivo",
      "Foto oficial",
    ],
  },
  {
    id: "evt_002",
    slug: "5k-malecon-coro-2026",
    name: "5K Malecon de Coro",
    organizerName: "Falcon Trail Runners",
    date: "2026-04-22T07:30:00.000Z",
    location: "Malecon de Coro",
    state: "Falcon",
    distanceKm: 5,
    discipline: "ruta",
    description:
      "Carrera urbana 5K por el malecon de Coro. Recorrido plano, ideal para hacer marca personal.",
    priceVes: 150,
    priceUsd: 8,
    maxParticipants: 300,
    registeredCount: 0,
    coverImageUrl:
      "https://images.unsplash.com/photo-1486218119243-13883505764c?w=1200&q=80",
    status: "draft",
    categories: STANDARD_CATEGORIES,
    includes: ["Hidratacion en meta", "Dorsal", "Medalla"],
  },
];

export function getEventBySlug(slug: string): Event | undefined {
  return MOCK_EVENTS.find((e) => e.slug === slug);
}

export function getAllEvents(): Event[] {
  return MOCK_EVENTS;
}

export function getPublishedEvents(): Event[] {
  return MOCK_EVENTS.filter((e) => e.status === "published");
}
