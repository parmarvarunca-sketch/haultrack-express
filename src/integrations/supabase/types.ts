export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      circle_checks: {
        Row: {
          created_at: string
          defect_level: string | null
          driver_id: string
          id: string
          notes: string | null
          passed: boolean
          photo_path: string | null
          truck: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          defect_level?: string | null
          driver_id: string
          id?: string
          notes?: string | null
          passed: boolean
          photo_path?: string | null
          truck: string
        }
        Update: {
          created_at?: string
          defect_level?: string | null
          driver_id?: string
          id?: string
          notes?: string | null
          passed?: boolean
          photo_path?: string | null
          truck?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          created_at: string
          driver_id: string
          id: string
          kind: string
          photo_path: string
          truck: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_id: string
          id?: string
          kind?: string
          photo_path: string
          truck: string
        }
        Update: {
          created_at?: string
          driver_id?: string
          id?: string
          kind?: string
          photo_path?: string
          truck?: string
        }
        Relationships: []
      }
      facilities: {
        Row: {
          address: string
          created_at: string
          dock_hours: string | null
          forklift: boolean
          gate_code: string | null
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          created_at?: string
          dock_hours?: string | null
          forklift?: boolean
          gate_code?: string | null
          id?: string
          name: string
          user_id: string
        }
        Update: {
          address?: string
          created_at?: string
          dock_hours?: string | null
          forklift?: boolean
          gate_code?: string | null
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      load_requests: {
        Row: {
          amount: number | null
          approved_at: string | null
          bol_path: string | null
          created_at: string
          delivered_at: string | null
          destination: string
          distance_km: number | null
          dock_notes: string | null
          driver_id: string | null
          estimate: number | null
          freight_type: string
          id: string
          invoiced_at: string | null
          job_status: string
          origin: string
          pickup_date: string
          ref: string
          request_type: string
          signature_path: string | null
          status: string
          truck: string | null
          user_id: string
          weight_lbs: number | null
          window_from: string | null
          window_to: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          bol_path?: string | null
          created_at?: string
          delivered_at?: string | null
          destination: string
          distance_km?: number | null
          dock_notes?: string | null
          driver_id?: string | null
          estimate?: number | null
          freight_type: string
          id?: string
          invoiced_at?: string | null
          job_status?: string
          origin: string
          pickup_date: string
          ref?: string
          request_type: string
          signature_path?: string | null
          status?: string
          truck?: string | null
          user_id: string
          weight_lbs?: number | null
          window_from?: string | null
          window_to?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          bol_path?: string | null
          created_at?: string
          delivered_at?: string | null
          destination?: string
          distance_km?: number | null
          dock_notes?: string | null
          driver_id?: string | null
          estimate?: number | null
          freight_type?: string
          id?: string
          invoiced_at?: string | null
          job_status?: string
          origin?: string
          pickup_date?: string
          ref?: string
          request_type?: string
          signature_path?: string | null
          status?: string
          truck?: string | null
          user_id?: string
          weight_lbs?: number | null
          window_from?: string | null
          window_to?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          alert_prefs: NonNullable<Json>
          company_name: string | null
          contact_name: string | null
          created_at: string
          id: string
          language: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_prefs?: NonNullable<Json>
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          id: string
          language?: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          alert_prefs?: NonNullable<Json>
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          id?: string
          language?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      trucks: {
        Row: {
          last_maintenance: string | null
          name: string
          notes: string | null
          plate: string | null
          saaq_expiry: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          last_maintenance?: string | null
          name: string
          notes?: string | null
          plate?: string | null
          saaq_expiry?: string | null
          updated_at?: string
        }
        Update: {
          last_maintenance?: string | null
          name?: string
          notes?: string | null
          plate?: string | null
          saaq_expiry?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_drivers: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
        }[]
      }
    }
    Enums: {
      app_role: "dispatcher" | "customer" | "driver"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["dispatcher", "customer", "driver"],
    },
  },
} as const
