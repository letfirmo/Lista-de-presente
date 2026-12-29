import type {
  ContributionStatus,
  GiftStatus,
  GiftType,
  PixKeyType,
} from './domain';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      delivery_addresses: {
        Row: {
          id: string;
          owner_id: string;
          label: string;
          recipient_name: string;
          street: string;
          number: string;
          complement: string | null;
          neighborhood: string;
          city: string;
          state: string;
          postal_code: string;
          reference_notes: string | null;
          is_default: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          label: string;
          recipient_name: string;
          street: string;
          number: string;
          complement?: string | null;
          neighborhood: string;
          city: string;
          state: string;
          postal_code: string;
          reference_notes?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          label?: string;
          recipient_name?: string;
          street?: string;
          number?: string;
          complement?: string | null;
          neighborhood?: string;
          city?: string;
          state?: string;
          postal_code?: string;
          reference_notes?: string | null;
          is_default?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gift_lists: {
        Row: {
          id: string;
          owner_id: string;
          slug: string;
          title: string;
          subtitle: string | null;
          description: string | null;
          event_date: string | null;
          cover_image_url: string | null;
          pix_key_type: PixKeyType;
          pix_key: string;
          pix_recipient_name: string;
          pix_recipient_city: string;
          default_delivery_address_id: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug: string;
          title: string;
          subtitle?: string | null;
          description?: string | null;
          event_date?: string | null;
          cover_image_url?: string | null;
          pix_key_type: PixKeyType;
          pix_key: string;
          pix_recipient_name: string;
          pix_recipient_city: string;
          default_delivery_address_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          slug?: string;
          title?: string;
          subtitle?: string | null;
          description?: string | null;
          event_date?: string | null;
          cover_image_url?: string | null;
          pix_key_type?: PixKeyType;
          pix_key?: string;
          pix_recipient_name?: string;
          pix_recipient_city?: string;
          default_delivery_address_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gifts: {
        Row: {
          id: string;
          gift_list_id: string;
          type: GiftType;
          status: GiftStatus;
          title: string;
          description: string | null;
          category: string | null;
          image_url: string | null;
          price_cents: number | null;
          target_amount_cents: number | null;
          collected_amount_cents: number;
          min_contribution_cents: number | null;
          allow_overfunding: boolean;
          external_url: string | null;
          delivery_address_id: string | null;
          quantity_total: number;
          quantity_claimed: number;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          gift_list_id: string;
          type: GiftType;
          status?: GiftStatus;
          title: string;
          description?: string | null;
          category?: string | null;
          image_url?: string | null;
          price_cents?: number | null;
          target_amount_cents?: number | null;
          collected_amount_cents?: number;
          min_contribution_cents?: number | null;
          allow_overfunding?: boolean;
          external_url?: string | null;
          delivery_address_id?: string | null;
          quantity_total?: number;
          quantity_claimed?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          gift_list_id?: string;
          type?: GiftType;
          status?: GiftStatus;
          title?: string;
          description?: string | null;
          category?: string | null;
          image_url?: string | null;
          price_cents?: number | null;
          target_amount_cents?: number | null;
          collected_amount_cents?: number;
          min_contribution_cents?: number | null;
          allow_overfunding?: boolean;
          external_url?: string | null;
          delivery_address_id?: string | null;
          quantity_total?: number;
          quantity_claimed?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contributions: {
        Row: {
          id: string;
          gift_list_id: string;
          gift_id: string;
          guest_name: string;
          guest_contact: string | null;
          guest_message: string | null;
          is_message_public: boolean;
          amount_cents: number | null;
          quantity: number;
          pix_txid: string | null;
          status: ContributionStatus;
          confirmed_at: string | null;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          gift_list_id: string;
          gift_id: string;
          guest_name: string;
          guest_contact?: string | null;
          guest_message?: string | null;
          is_message_public?: boolean;
          amount_cents?: number | null;
          quantity?: number;
          pix_txid?: string | null;
          status?: ContributionStatus;
          confirmed_at?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          gift_list_id?: string;
          gift_id?: string;
          guest_name?: string;
          guest_contact?: string | null;
          guest_message?: string | null;
          is_message_public?: boolean;
          amount_cents?: number | null;
          quantity?: number;
          pix_txid?: string | null;
          status?: ContributionStatus;
          confirmed_at?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      public_guest_messages: {
        Row: {
          id: string;
          gift_list_id: string;
          gift_id: string;
          gift_title: string;
          guest_name: string;
          guest_message: string;
          created_at: string;
        };
        Relationships: [];
      };
    };
    Functions: {
      claim_or_contribute_gift: {
        Args: {
          p_gift_id: string;
          p_guest_name: string;
          p_guest_contact?: string | null;
          p_guest_message?: string | null;
          p_is_message_public?: boolean;
          p_amount_cents?: number | null;
          p_quantity?: number;
          p_pix_txid?: string | null;
        };
        Returns: Database['public']['Tables']['contributions']['Row'];
      };
      reconcile_contribution_status: {
        Args: {
          p_contribution_id: string;
          p_new_status: ContributionStatus;
        };
        Returns: Database['public']['Tables']['contributions']['Row'];
      };
    };
    Enums: {
      gift_type: GiftType;
      gift_status: GiftStatus;
      contribution_status: ContributionStatus;
      pix_key_type: PixKeyType;
    };
    CompositeTypes: Record<string, never>;
  };
}
