export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      communities: {
        Row: {
          boundary: unknown
          created_at: string
          description: string | null
          geojson_area: Json | null
          id: string
          is_private: boolean
          name: string
          native_species_ids: string[]
          parent_community_id: string | null
          slug: string
          type: string
          useful_links: Json
        }
        Insert: {
          boundary?: unknown
          created_at?: string
          description?: string | null
          geojson_area?: Json | null
          id?: string
          is_private?: boolean
          name: string
          native_species_ids?: string[]
          parent_community_id?: string | null
          slug: string
          type?: string
          useful_links?: Json
        }
        Update: {
          boundary?: unknown
          created_at?: string
          description?: string | null
          geojson_area?: Json | null
          id?: string
          is_private?: boolean
          name?: string
          native_species_ids?: string[]
          parent_community_id?: string | null
          slug?: string
          type?: string
          useful_links?: Json
        }
        Relationships: [
          {
            foreignKeyName: "communities_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_invites: {
        Row: {
          code: string
          community_id: string
          created_at: string
        }
        Insert: {
          code: string
          community_id: string
          created_at?: string
        }
        Update: {
          code?: string
          community_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_invites_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: true
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      community_members: {
        Row: {
          community_id: string
          id: string
          joined_at: string
          plan_id: string | null
          profile_id: string
          role: string
        }
        Insert: {
          community_id: string
          id?: string
          joined_at?: string
          plan_id?: string | null
          profile_id: string
          role?: string
        }
        Update: {
          community_id?: string
          id?: string
          joined_at?: string
          plan_id?: string | null
          profile_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_members_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_members_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      community_requests: {
        Row: {
          area: string | null
          community_id: string | null
          created_at: string
          description: string | null
          id: string
          is_private: boolean
          name: string
          parent_community_id: string | null
          requested_by: string
          reviewed_at: string | null
          status: string
        }
        Insert: {
          area?: string | null
          community_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_private?: boolean
          name: string
          parent_community_id?: string | null
          requested_by: string
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          area?: string | null
          community_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_private?: boolean
          name?: string
          parent_community_id?: string | null
          requested_by?: string
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_requests_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_requests_parent_community_id_fkey"
            columns: ["parent_community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_entries: {
        Row: {
          competition_id: string
          joined_at: string
          profile_id: string
          team_id: string
        }
        Insert: {
          competition_id: string
          joined_at?: string
          profile_id: string
          team_id: string
        }
        Update: {
          competition_id?: string
          joined_at?: string
          profile_id?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competition_entries_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_entries_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_entries_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competition_entries_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "competition_teams"
            referencedColumns: ["id"]
          },
        ]
      }
      competition_teams: {
        Row: {
          competition_id: string
          id: string
          name: string
        }
        Insert: {
          competition_id: string
          id?: string
          name: string
        }
        Update: {
          competition_id?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "competition_teams_competition_id_fkey"
            columns: ["competition_id"]
            isOneToOne: false
            referencedRelation: "competitions"
            referencedColumns: ["id"]
          },
        ]
      }
      competitions: {
        Row: {
          community_id: string
          created_at: string
          created_by: string | null
          description: string | null
          ends_on: string
          id: string
          name: string
          prize: string | null
          sponsor: string | null
          starts_on: string
        }
        Insert: {
          community_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_on: string
          id?: string
          name: string
          prize?: string | null
          sponsor?: string | null
          starts_on: string
        }
        Update: {
          community_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_on?: string
          id?: string
          name?: string
          prize?: string | null
          sponsor?: string | null
          starts_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitions_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_posts: {
        Row: {
          author_id: string | null
          body: string | null
          category: string | null
          community_id: string | null
          created_at: string
          event_at: string | null
          id: string
          kind: string
          photo_url: string | null
          title: string | null
          tree_id: string | null
        }
        Insert: {
          author_id?: string | null
          body?: string | null
          category?: string | null
          community_id?: string | null
          created_at?: string
          event_at?: string | null
          id?: string
          kind: string
          photo_url?: string | null
          title?: string | null
          tree_id?: string | null
        }
        Update: {
          author_id?: string | null
          body?: string | null
          category?: string | null
          community_id?: string | null
          created_at?: string
          event_at?: string | null
          id?: string
          kind?: string
          photo_url?: string | null
          title?: string | null
          tree_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feed_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_posts_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_posts_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          content: string | null
          created_at: string
          id: string
          nav_order: number
          parent_id: string | null
          show_in_nav: boolean
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          nav_order?: number
          parent_id?: string | null
          show_in_nav?: boolean
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          nav_order?: number
          parent_id?: string | null
          show_in_nav?: boolean
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pages_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
        ]
      }
      planting_suggestions: {
        Row: {
          created_at: string
          id: string
          lat: number | null
          lng: number | null
          location: unknown
          notes: string | null
          suggested_by: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          location: unknown
          notes?: string | null
          suggested_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          location?: unknown
          notes?: string | null
          suggested_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "planting_suggestions_suggested_by_fkey"
            columns: ["suggested_by"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planting_suggestions_suggested_by_fkey"
            columns: ["suggested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      point_events: {
        Row: {
          action_type: string
          created_at: string
          id: string
          points: number
          profile_id: string
          reference_id: string | null
          reference_type: string | null
        }
        Insert: {
          action_type: string
          created_at?: string
          id?: string
          points: number
          profile_id: string
          reference_id?: string | null
          reference_type?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          id?: string
          points?: number
          profile_id?: string
          reference_id?: string | null
          reference_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "point_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "point_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          post_id: string
          profile_id: string
        }
        Insert: {
          created_at?: string
          post_id: string
          profile_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "feed_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auth_user_id: string
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          earned_reminder_sent_at: string | null
          earned_tree_reminders: boolean
          id: string
          role: Database["public"]["Enums"]["user_role"]
          total_points: number
        }
        Insert: {
          auth_user_id: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          earned_reminder_sent_at?: string | null
          earned_tree_reminders?: boolean
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          total_points?: number
        }
        Update: {
          auth_user_id?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          earned_reminder_sent_at?: string | null
          earned_tree_reminders?: boolean
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          total_points?: number
        }
        Relationships: []
      }
      rate_limit_hits: {
        Row: {
          hit_at: string
          key: string
        }
        Insert: {
          hit_at?: string
          key: string
        }
        Update: {
          hit_at?: string
          key?: string
        }
        Relationships: []
      }
      reward_redemptions: {
        Row: {
          fulfilled_at: string | null
          id: string
          profile_id: string
          redeemed_at: string
          reward_id: string
          status: string
        }
        Insert: {
          fulfilled_at?: string | null
          id?: string
          profile_id: string
          redeemed_at?: string
          reward_id: string
          status?: string
        }
        Update: {
          fulfilled_at?: string | null
          id?: string
          profile_id?: string
          redeemed_at?: string
          reward_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reward_redemptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reward_redemptions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          active: boolean
          created_at: string
          criteria: string | null
          criteria_count: number | null
          description: string | null
          id: string
          points_required: number
          title: string
          type: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          criteria?: string | null
          criteria_count?: number | null
          description?: string | null
          id?: string
          points_required: number
          title: string
          type?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          criteria?: string | null
          criteria_count?: number | null
          description?: string | null
          id?: string
          points_required?: number
          title?: string
          type?: string
        }
        Relationships: []
      }
      tree_species: {
        Row: {
          avg_co2_kg_per_year: number | null
          common_name: string
          description: string | null
          id: string
          image_url: string | null
          scientific_name: string
        }
        Insert: {
          avg_co2_kg_per_year?: number | null
          common_name: string
          description?: string | null
          id?: string
          image_url?: string | null
          scientific_name: string
        }
        Update: {
          avg_co2_kg_per_year?: number | null
          common_name?: string
          description?: string | null
          id?: string
          image_url?: string | null
          scientific_name?: string
        }
        Relationships: []
      }
      tree_updates: {
        Row: {
          author_id: string | null
          content: string | null
          created_at: string
          id: string
          photo_urls: string[]
          tree_id: string
        }
        Insert: {
          author_id?: string | null
          content?: string | null
          created_at?: string
          id?: string
          photo_urls?: string[]
          tree_id: string
        }
        Update: {
          author_id?: string | null
          content?: string | null
          created_at?: string
          id?: string
          photo_urls?: string[]
          tree_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tree_updates_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tree_updates_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tree_updates_tree_id_fkey"
            columns: ["tree_id"]
            isOneToOne: false
            referencedRelation: "trees"
            referencedColumns: ["id"]
          },
        ]
      }
      trees: {
        Row: {
          community_id: string | null
          created_at: string
          donation_project: string | null
          earned_activity: string | null
          id: string
          lat: number | null
          lng: number | null
          location: unknown
          notes: string | null
          photo_urls: string[]
          planted_at: string
          planted_by: string | null
          quantity: number
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          species_id: string | null
          status: string
        }
        Insert: {
          community_id?: string | null
          created_at?: string
          donation_project?: string | null
          earned_activity?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          location?: unknown
          notes?: string | null
          photo_urls?: string[]
          planted_at?: string
          planted_by?: string | null
          quantity?: number
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          species_id?: string | null
          status?: string
        }
        Update: {
          community_id?: string | null
          created_at?: string
          donation_project?: string | null
          earned_activity?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          location?: unknown
          notes?: string | null
          photo_urls?: string[]
          planted_at?: string
          planted_by?: string | null
          quantity?: number
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          source?: string
          species_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "trees_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trees_planted_by_fkey"
            columns: ["planted_by"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trees_planted_by_fkey"
            columns: ["planted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trees_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trees_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trees_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "tree_species"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      leaderboard: {
        Row: {
          avatar_url: string | null
          display_name: string | null
          id: string | null
          rank: number | null
          total_points: number | null
          trees_planted: number | null
          updates_posted: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      approve_community_request: {
        Args: { p_request_id: string; p_slug: string }
        Returns: string
      }
      badge_progress: { Args: { p_profile_id: string }; Returns: Json }
      can_see_community: { Args: { p_community_id: string }; Returns: boolean }
      competition_standings: {
        Args: { p_competition_id: string }
        Returns: Json
      }
      earned_tree_reminder_recipients: {
        Args: never
        Returns: {
          display_name: string
          email: string
          profile_id: string
        }[]
      }
      ensure_community_invite: {
        Args: { p_community_id: string; p_renew?: boolean }
        Returns: string
      }
      hit_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      insert_tree: {
        Args: {
          p_community_id: string
          p_lat: number
          p_lng: number
          p_notes?: string
          p_photo_urls?: string[]
          p_planted_by: string
          p_species_id: string
          p_status?: string
        }
        Returns: {
          community_id: string | null
          created_at: string
          donation_project: string | null
          earned_activity: string | null
          id: string
          lat: number | null
          lng: number | null
          location: unknown
          notes: string | null
          photo_urls: string[]
          planted_at: string
          planted_by: string | null
          quantity: number
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          species_id: string | null
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "trees"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      leaderboard_points: {
        Args: { p_community_ids?: string[]; p_since?: string }
        Returns: Json
      }
      member_tree_map: { Args: { p_viewer: string }; Returns: Json }
      native_species_for: {
        Args: { p_community_id: string }
        Returns: string[]
      }
      orphaned_tree_photos: {
        Args: { p_limit?: number; p_older_than_hours?: number }
        Returns: string[]
      }
      public_tree_map: { Args: never; Returns: Json }
      tree_stats: {
        Args: { p_community_ids?: string[]; p_top?: number }
        Returns: Json
      }
      trees_near_point: {
        Args: { p_lat: number; p_lng: number; p_metres?: number }
        Returns: {
          community_id: string | null
          created_at: string
          donation_project: string | null
          earned_activity: string | null
          id: string
          lat: number | null
          lng: number | null
          location: unknown
          notes: string | null
          photo_urls: string[]
          planted_at: string
          planted_by: string | null
          quantity: number
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          source: string
          species_id: string | null
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "trees"
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      user_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      user_role: ["admin", "user"],
    },
  },
} as const

