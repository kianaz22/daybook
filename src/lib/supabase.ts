import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured.')
  }
  if (!client) {
    client = createClient(url!, anonKey!)
  }
  return client
}

export function appOrigin(): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return `${window.location.origin}${base}`
}

export function describeAuthError(error: unknown): string {
  const message =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? error.message
        : error && typeof error === 'object' && 'message' in error
          ? String((error as { message: unknown }).message)
          : ''

  if (/failed to fetch|networkerror|load failed|fetch/i.test(message)) {
    return 'Cannot reach Supabase. If the project is paused, restore it at supabase.com and try again.'
  }

  return message || 'Something went wrong. Try again.'
}