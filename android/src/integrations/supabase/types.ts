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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      email_failure_alerts: {
        Row: {
          alerted_at: string
          error_message: string | null
          id: string
          message_id: string
          recipient_email: string | null
          status: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          alerted_at?: string
          error_message?: string | null
          id?: string
          message_id: string
          recipient_email?: string | null
          status?: string | null
          template_name?: string | null
        }
        Update: {
          alerted_at?: string
          error_message?: string | null
          id?: string
          message_id?: string
          recipient_email?: string | null
          status?: string | null
          template_name?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      exchange_rate_cache: {
        Row: {
          fetched_at: string
          id: number
          rates: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id?: number
          rates: NonNullable<Json>
        }
        Update: {
          fetched_at?: string
          id?: number
          rates?: NonNullable<Json>
        }
        Relationships: []
      }
      expiration_reminders: {
        Row: {
          created_at: string
          id: string
          purchase_id: string
          send_at: string
          sent_at: string | null
          user_email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          purchase_id: string
          send_at: string
          sent_at?: string | null
          user_email: string
        }
        Update: {
          created_at?: string
          id?: string
          purchase_id?: string
          send_at?: string
          sent_at?: string | null
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "expiration_reminders_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: false
            referencedRelation: "purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_send_log: {
        Row: {
          bounced_at: string | null
          clicked_at: string | null
          complained_at: string | null
          delivered_at: string | null
          email: string
          error_message: string | null
          id: string
          kind: string
          language: string | null
          opened_at: string | null
          resend_message_id: string | null
          sent_at: string
          status: string
          subscriber_id: string | null
          tip_title: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          bounced_at?: string | null
          clicked_at?: string | null
          complained_at?: string | null
          delivered_at?: string | null
          email: string
          error_message?: string | null
          id?: string
          kind?: string
          language?: string | null
          opened_at?: string | null
          resend_message_id?: string | null
          sent_at?: string
          status: string
          subscriber_id?: string | null
          tip_title: string
          topic: string
        }
        Update: {
          bounced_at?: string | null
          clicked_at?: string | null
          complained_at?: string | null
          delivered_at?: string | null
          email?: string
          error_message?: string | null
          id?: string
          kind?: string
          language?: string | null
          opened_at?: string | null
          resend_message_id?: string | null
          sent_at?: string
          status?: string
          subscriber_id?: string | null
          tip_title?: string
          topic?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_send_log_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "newsletter_subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          is_confirmed: boolean
          language: string
          last_topic_sent: string | null
          manage_token: string
          topics: string[]
          topics_sent_count: number
          unsubscribed_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_confirmed?: boolean
          language?: string
          last_topic_sent?: string | null
          manage_token?: string
          topics?: string[]
          topics_sent_count?: number
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_confirmed?: boolean
          language?: string
          last_topic_sent?: string | null
          manage_token?: string
          topics?: string[]
          topics_sent_count?: number
          unsubscribed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payment_failures: {
        Row: {
          amount_cents: number | null
          created_at: string
          currency: string | null
          decline_code: string | null
          failure_code: string | null
          failure_message: string | null
          id: string
          next_payment_attempt: string | null
          stripe_customer_id: string | null
          stripe_event_id: string | null
          stripe_invoice_id: string | null
          stripe_subscription_id: string | null
          user_email: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          decline_code?: string | null
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          next_payment_attempt?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          user_email?: string | null
        }
        Update: {
          amount_cents?: number | null
          created_at?: string
          currency?: string | null
          decline_code?: string | null
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          next_payment_attempt?: string | null
          stripe_customer_id?: string | null
          stripe_event_id?: string | null
          stripe_invoice_id?: string | null
          stripe_subscription_id?: string | null
          user_email?: string | null
        }
        Relationships: []
      }
      plan_switch_smoke_log: {
        Row: {
          admin_user_id: string | null
          applies_at_period_end: boolean | null
          created_at: string
          from_months: number | null
          from_price_id: string | null
          history_preserved: boolean | null
          id: string
          notes: string | null
          result: string
          stripe_subscription_id: string | null
          to_months: number | null
          to_price_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_user_id?: string | null
          applies_at_period_end?: boolean | null
          created_at?: string
          from_months?: number | null
          from_price_id?: string | null
          history_preserved?: boolean | null
          id?: string
          notes?: string | null
          result: string
          stripe_subscription_id?: string | null
          to_months?: number | null
          to_price_id?: string | null
        }
        Update: {
          admin_user_id?: string | null
          applies_at_period_end?: boolean | null
          created_at?: string
          from_months?: number | null
          from_price_id?: string | null
          history_preserved?: boolean | null
          id?: string
          notes?: string | null
          result?: string
          stripe_subscription_id?: string | null
          to_months?: number | null
          to_price_id?: string | null
        }
        Relationships: []
      }
      price_audit_alerts: {
        Row: {
          acknowledged: boolean
          acknowledged_at: string | null
          created_at: string
          detected_at: string
          error_message: string | null
          id: string
          intended_cents: number
          label: string
          live_cents: number | null
          live_currency: string | null
          price_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          detected_at?: string
          error_message?: string | null
          id?: string
          intended_cents: number
          label: string
          live_cents?: number | null
          live_currency?: string | null
          price_id: string
        }
        Update: {
          acknowledged?: boolean
          acknowledged_at?: string | null
          created_at?: string
          detected_at?: string
          error_message?: string | null
          id?: string
          intended_cents?: number
          label?: string
          live_cents?: number | null
          live_currency?: string | null
          price_id?: string
        }
        Relationships: []
      }
      processed_webhooks: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          preferences: Json | null
          updated_at: string
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          preferences?: Json | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          preferences?: Json | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      purchase_audit_log: {
        Row: {
          context: Json | null
          created_at: string
          id: string
          idempotency_key: string | null
          message: string | null
          purchase_id: string | null
          self_test_run_id: string | null
          stage: string
          status: string
          stripe_event_id: string | null
          stripe_session_id: string | null
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          message?: string | null
          purchase_id?: string | null
          self_test_run_id?: string | null
          stage: string
          status: string
          stripe_event_id?: string | null
          stripe_session_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          message?: string | null
          purchase_id?: string | null
          self_test_run_id?: string | null
          stage?: string
          status?: string
          stripe_event_id?: string | null
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount_cents: number
          billing_mode: string
          canceled_at: string | null
          category: string | null
          created_at: string
          currency: string
          customer_name: string | null
          customer_phone: string | null
          display_id: string | null
          duration: string | null
          id: string
          invoice_number: string | null
          invoice_pdf_path: string | null
          last_receipt_resent_at: string | null
          metadata: Json | null
          months_count: number | null
          notification_status: string | null
          pack_type: string | null
          period_end: string | null
          period_start: string | null
          plan_name: string | null
          price_id: string
          receipt_email_sent_at: string | null
          receipt_pdf_attempts: number
          receipt_pdf_last_error: string | null
          receipt_pdf_path: string | null
          refund_amount_cents: number | null
          refunded_at: string | null
          status: string
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_email: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          billing_mode: string
          canceled_at?: string | null
          category?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          customer_phone?: string | null
          display_id?: string | null
          duration?: string | null
          id?: string
          invoice_number?: string | null
          invoice_pdf_path?: string | null
          last_receipt_resent_at?: string | null
          metadata?: Json | null
          months_count?: number | null
          notification_status?: string | null
          pack_type?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_name?: string | null
          price_id: string
          receipt_email_sent_at?: string | null
          receipt_pdf_attempts?: number
          receipt_pdf_last_error?: string | null
          receipt_pdf_path?: string | null
          refund_amount_cents?: number | null
          refunded_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_email: string
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          billing_mode?: string
          canceled_at?: string | null
          category?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          customer_phone?: string | null
          display_id?: string | null
          duration?: string | null
          id?: string
          invoice_number?: string | null
          invoice_pdf_path?: string | null
          last_receipt_resent_at?: string | null
          metadata?: Json | null
          months_count?: number | null
          notification_status?: string | null
          pack_type?: string | null
          period_end?: string | null
          period_start?: string | null
          plan_name?: string | null
          price_id?: string
          receipt_email_sent_at?: string | null
          receipt_pdf_attempts?: number
          receipt_pdf_last_error?: string | null
          receipt_pdf_path?: string | null
          refund_amount_cents?: number | null
          refunded_at?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_email?: string
          user_id?: string | null
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          event_type: string
          id: string
          ip_hash: string | null
          severity: string
          source: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          event_type: string
          id?: string
          ip_hash?: string | null
          severity?: string
          source: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          event_type?: string
          id?: string
          ip_hash?: string | null
          severity?: string
          source?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      session_bookings: {
        Row: {
          created_at: string
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          id: string
          language: string
          notes: string | null
          offer_key: string | null
          paid_at: string | null
          session_date: string
          session_time: string
          session_type: string
          status: string
          stripe_session_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          language?: string
          notes?: string | null
          offer_key?: string | null
          paid_at?: string | null
          session_date: string
          session_time: string
          session_type: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          id?: string
          language?: string
          notes?: string | null
          offer_key?: string | null
          paid_at?: string | null
          session_date?: string
          session_time?: string
          session_type?: string
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      site_maintenance: {
        Row: {
          enabled: boolean
          expected_ready_at: string | null
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          expected_ready_at?: string | null
          id?: number
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          expected_ready_at?: string | null
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      stripe_pm_snapshots: {
        Row: {
          alert_sent: boolean | null
          created_at: string
          diff: Json | null
          id: string
          mode: string
          snapshot: NonNullable<Json>
          source: string
        }
        ComputedFields: never
        Insert: {
          alert_sent?: boolean | null
          created_at?: string
          diff?: Json | null
          id?: string
          mode: string
          snapshot: NonNullable<Json>
          source: string
        }
        Update: {
          alert_sent?: boolean | null
          created_at?: string
          diff?: Json | null
          id?: string
          mode?: string
          snapshot?: NonNullable<Json>
          source?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      webhook_failures: {
        Row: {
          alert_sent: boolean
          context: Json | null
          created_at: string
          error_message: string
          event_id: string | null
          event_type: string | null
          id: string
          source: string
          stage: string
        }
        ComputedFields: never
        Insert: {
          alert_sent?: boolean
          context?: Json | null
          created_at?: string
          error_message: string
          event_id?: string | null
          event_type?: string | null
          id?: string
          source: string
          stage: string
        }
        Update: {
          alert_sent?: boolean
          context?: Json | null
          created_at?: string
          error_message?: string
          event_id?: string | null
          event_type?: string | null
          id?: string
          source?: string
          stage?: string
        }
        Relationships: []
      }
      webhook_replay_log: {
        Row: {
          admin_user_id: string | null
          created_at: string
          event_type: string | null
          forced: boolean
          id: string
          notes: string | null
          result: string
          stripe_event_id: string
        }
        ComputedFields: never
        Insert: {
          admin_user_id?: string | null
          created_at?: string
          event_type?: string | null
          forced?: boolean
          id?: string
          notes?: string | null
          result: string
          stripe_event_id: string
        }
        Update: {
          admin_user_id?: string | null
          created_at?: string
          event_type?: string | null
          forced?: boolean
          id?: string
          notes?: string | null
          result?: string
          stripe_event_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      booked_slots: {
        Args: { _date: string }
        Returns: {
          slot: string
        }[]
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      generate_purchase_display_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_email_by_username: { Args: { _username: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
