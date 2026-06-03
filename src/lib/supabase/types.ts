// Tipos de la base de datos Supabase.
// IDEAL: generar automaticamente con `supabase gen types typescript`.
// Mientras tanto, los mantenemos a mano sincronizados con la migracion SQL.

export type Database = {
  public: {
    Tables: {
      organizers: {
        Row: {
          id: string;
          clerk_user_id: string;
          name: string;
          slug: string;
          plan: "junior" | "senior" | "mayors";
          state: string | null;
          city: string | null;
          verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clerk_user_id: string;
          name: string;
          slug: string;
          plan?: "junior" | "senior" | "mayors";
          state?: string | null;
          city?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          clerk_user_id?: string;
          name?: string;
          slug?: string;
          plan?: "junior" | "senior" | "mayors";
          state?: string | null;
          city?: string | null;
          verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          organizer_id: string;
          slug: string;
          name: string;
          date: string;
          location: string;
          state: string;
          discipline: "trail" | "ruta" | "caminata";
          distance_km: number;
          description: string | null;
          price_ves: number;
          price_usd: number;
          max_participants: number;
          registered_count: number;
          cover_image_url: string | null;
          status: "draft" | "published" | "closed" | "completed";
          includes: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organizer_id: string;
          slug: string;
          name: string;
          date: string;
          location: string;
          state: string;
          discipline: "trail" | "ruta" | "caminata";
          distance_km: number;
          description?: string | null;
          price_ves?: number;
          price_usd?: number;
          max_participants?: number;
          registered_count?: number;
          cover_image_url?: string | null;
          status?: "draft" | "published" | "closed" | "completed";
          includes?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organizer_id?: string;
          slug?: string;
          name?: string;
          date?: string;
          location?: string;
          state?: string;
          discipline?: "trail" | "ruta" | "caminata";
          distance_km?: number;
          description?: string | null;
          price_ves?: number;
          price_usd?: number;
          max_participants?: number;
          registered_count?: number;
          cover_image_url?: string | null;
          status?: "draft" | "published" | "closed" | "completed";
          includes?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "events_organizer_id_fkey";
            columns: ["organizer_id"];
            isOneToOne: false;
            referencedRelation: "organizers";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [key: string]: never };
    Functions: { [key: string]: never };
    Enums: { [key: string]: never };
    CompositeTypes: { [key: string]: never };
  };
};
