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
          country: string;
          preferred_language: string;
          payment_instructions_pago_movil: string | null;
          payment_instructions_transferencia: string | null;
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
          country?: string;
          preferred_language?: string;
          payment_instructions_pago_movil?: string | null;
          payment_instructions_transferencia?: string | null;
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
          country?: string;
          preferred_language?: string;
          payment_instructions_pago_movil?: string | null;
          payment_instructions_transferencia?: string | null;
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
      inscriptions: {
        Row: {
          id: string;
          event_id: string;
          full_name: string;
          email: string;
          phone: string | null;
          document_id: string | null;
          birthdate: string;
          gender: "M" | "F" | "X" | null;
          t_shirt_size: "XS" | "S" | "M" | "L" | "XL" | "XXL" | null;
          emergency_contact_name: string | null;
          emergency_contact_phone: string | null;
          category: "junior" | "senior" | "mayors";
          bib_number: number;
          payment_status: "pending" | "confirmed" | "failed";
          payment_method:
            | "pago_movil"
            | "transferencia"
            | "stripe"
            | "free"
            | null;
          payment_amount_ves: number;
          payment_amount_usd: number;
          payment_reference: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          full_name: string;
          email: string;
          phone?: string | null;
          document_id?: string | null;
          birthdate: string;
          gender?: "M" | "F" | "X" | null;
          t_shirt_size?: "XS" | "S" | "M" | "L" | "XL" | "XXL" | null;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          category: "junior" | "senior" | "mayors";
          bib_number: number;
          payment_status?: "pending" | "confirmed" | "failed";
          payment_method?:
            | "pago_movil"
            | "transferencia"
            | "stripe"
            | "free"
            | null;
          payment_amount_ves?: number;
          payment_amount_usd?: number;
          payment_reference?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          full_name?: string;
          email?: string;
          phone?: string | null;
          document_id?: string | null;
          birthdate?: string;
          gender?: "M" | "F" | "X" | null;
          t_shirt_size?: "XS" | "S" | "M" | "L" | "XL" | "XXL" | null;
          emergency_contact_name?: string | null;
          emergency_contact_phone?: string | null;
          category?: "junior" | "senior" | "mayors";
          bib_number?: number;
          payment_status?: "pending" | "confirmed" | "failed";
          payment_method?:
            | "pago_movil"
            | "transferencia"
            | "stripe"
            | "free"
            | null;
          payment_amount_ves?: number;
          payment_amount_usd?: number;
          payment_reference?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inscriptions_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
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
