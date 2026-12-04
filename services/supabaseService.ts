/**
 * Supabase Service
 * Handles database operations for image metadata storage
 */

import type { Preferences } from "./recommendations";
import { createClient } from "@supabase/supabase-js";

export type AttractionImage = {
  id: string;
  attraction_id: string;
  storage_key: string;
  thumbnail_url?: string;
  mobile_hero_url?: string;
  desktop_hero_url?: string;
  image_url: string;
  is_primary: boolean | null;
  created_at: string | null;
};

export type TravelerProfile = {
  user_id: string;
  display_name: string;
  interests: Preferences["interests"];
  region: string;
  pace: Preferences["pace"];
};

type Database = {
  public: {
    Tables: {
      traveler_profiles: {
        Row: TravelerProfile;
        Insert: TravelerProfile;
        Update: Partial<Omit<TravelerProfile, "user_id">>;
        Relationships: [];
      };
      attraction_images: {
        Row: AttractionImage;
        Insert: Pick<AttractionImage, "attraction_id" | "storage_key" | "image_url"> &
          Partial<Pick<AttractionImage, "is_primary">>;
        Update: Partial<Pick<AttractionImage, "is_primary">>;
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
  };
};

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "";

let supabase: ReturnType<typeof createClient<Database>> | null = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient<Database>(supabaseUrl, supabaseKey);
  } catch (error) {
    console.error('Failed to initialize Supabase:', error);
  }
} else {
  console.warn('Supabase credentials not found in environment variables');
}

export const accountClient = supabase;
export const hasImageStorage = supabase !== null;

export const getSupabaseClient = () => {
  if (!supabase) {
    throw new Error("Supabase image storage is unavailable.");
  }
  return supabase;
};

/**
 * Save image metadata to Supabase
 * Call this after successful Supabase Storage upload
 * 
 * @param attractionId - ID of the attraction
 * @param storagePath - Storage path from Supabase Storage (e.g., 'attractions/taj-mahal-123/1703688000000.jpg')
 * @param publicImageUrl - Public Supabase Storage URL
 * @param isPrimary - Whether this is the primary image
 * @returns Created image record
 */
export const saveAttractionImage = async (
  attractionId: string,
  storagePath: string,
  publicImageUrl: string,
  isPrimary: boolean = false
): Promise<AttractionImage> => {
  const { data, error } = await getSupabaseClient()
    .from("attraction_images")
    .insert([
      {
        attraction_id: attractionId,
        storage_key: storagePath,
        image_url: publicImageUrl,
        is_primary: isPrimary,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error saving image metadata:", error);
    throw new Error("Failed to save image metadata");
  }

  return data;
};

/**
 * Get all images for an attraction
 * 
 * @param attractionId - ID of the attraction
 * @returns Array of images
 */
export const getAttractionImages = async (
  attractionId: string
): Promise<AttractionImage[]> => {
  const { data, error } = await getSupabaseClient()
    .from("attraction_images")
    .select("*")
    .eq("attraction_id", attractionId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching images:", error);
    throw new Error("Failed to fetch images");
  }

  return data || [];
};

/**
 * Get primary image for an attraction
 * 
 * @param attractionId - ID of the attraction
 * @returns Primary image or null
 */
export const getPrimaryAttractionImage = async (
  attractionId: string
): Promise<AttractionImage | null> => {
  const { data, error } = await getSupabaseClient()
    .from("attraction_images")
    .select("*")
    .eq("attraction_id", attractionId)
    .eq("is_primary", true)
    .single();

  if (error && error.code !== "PGRST116") {
    // PGRST116 = no rows found
    console.error("Error fetching primary image:", error);
  }

  return data || null;
};

/**
 * Delete an image
 * 
 * @param imageId - ID of the image record
 * @param storageKey - Storage key for R2 deletion
 */
export const deleteAttractionImage = async (
  imageId: string,
  storageKey: string
): Promise<void> => {
  // Delete from database
  const { error: dbError } = await getSupabaseClient()
    .from("attraction_images")
    .delete()
    .eq("id", imageId);

  if (dbError) {
    console.error("Error deleting image from database:", dbError);
    throw new Error("Failed to delete image");
  }

  // Delete from R2 (you'll need to implement this on your backend)
  // For now, just return success from DB deletion
};

/**
 * Set an image as primary for an attraction
 * 
 * @param imageId - ID of the image to set as primary
 * @param attractionId - ID of the attraction
 */
export const setPrimaryImage = async (
  imageId: string,
  attractionId: string
): Promise<void> => {
  // First, unset any existing primary
  const { error: unsetError } = await getSupabaseClient()
    .from("attraction_images")
    .update({ is_primary: false })
    .eq("attraction_id", attractionId)
    .eq("is_primary", true);

  if (unsetError) {
    console.error("Error unsetting primary image:", unsetError);
    throw new Error("Failed to update primary image");
  }

  // Set new primary
  const { error: setError } = await getSupabaseClient()
    .from("attraction_images")
    .update({ is_primary: true })
    .eq("id", imageId);

  if (setError) {
    console.error("Error setting primary image:", setError);
    throw new Error("Failed to set primary image");
  }
};
