// Mentor system (N17). A high-level player marks a low-level as their pupil;
// both gain bonus XP while mentor is online. Pure transport + helpers.

import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from '../supabaseConfig';

export interface MentorshipRow {
  /** primary key (mentor_id, pupil_id) */
  mentor_id: string;
  pupil_id: string;
  mentor_name: string;
  pupil_name: string;
  pupil_level_at_start: number;
  graduated: boolean;            // pupil reached the milestone level
  created_at: string;
}

export const MENTOR_LEVEL_MIN = 80;   // mentor must be >= 80
export const PUPIL_LEVEL_MAX = 50;    // pupil must be <= 50
export const MENTOR_GRADUATION_LEVEL = 60; // pupil graduates at level 60
export const MENTOR_XP_BONUS = 0.20;  // both sides get +20% XP while online together

let _client: any = null;
const client = () => {
  if (_client) return _client;
  if (!isSupabaseConfigured()) return null;
  _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return _client;
};

/** Returns the active mentorships for a player (both as mentor and pupil). */
export async function fetchMentorships(playerId: string): Promise<MentorshipRow[]> {
  const c = client();
  if (!c) return [];
  const { data, error } = await c.from('mentorships').select('*').or(`mentor_id.eq.${playerId},pupil_id.eq.${playerId}`);
  if (error) return [];
  return (data || []) as MentorshipRow[];
}

export async function startMentorship(
  mentor: { id: string; name: string; level: number },
  pupil: { id: string; name: string; level: number }
): Promise<{ ok: boolean; error?: string }> {
  if (mentor.level < MENTOR_LEVEL_MIN) {
    return { ok: false, error: `Mentor must be at least level ${MENTOR_LEVEL_MIN}.` };
  }
  if (pupil.level > PUPIL_LEVEL_MAX) {
    return { ok: false, error: `Pupil must be at most level ${PUPIL_LEVEL_MAX}.` };
  }
  if (mentor.id === pupil.id) {
    return { ok: false, error: 'Cannot mentor yourself.' };
  }
  const c = client();
  if (!c) return { ok: false, error: 'Multiplayer disabled' };
  const { error } = await c.from('mentorships').insert({
    mentor_id: mentor.id,
    pupil_id: pupil.id,
    mentor_name: mentor.name,
    pupil_name: pupil.name,
    pupil_level_at_start: pupil.level,
    graduated: false,
    created_at: new Date().toISOString(),
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function endMentorship(mentorId: string, pupilId: string): Promise<boolean> {
  const c = client();
  if (!c) return false;
  const { error } = await c.from('mentorships').delete().match({ mentor_id: mentorId, pupil_id: pupilId });
  return !error;
}

export async function graduateIfReady(
  mentorId: string,
  pupilId: string,
  pupilLevel: number
): Promise<boolean> {
  if (pupilLevel < MENTOR_GRADUATION_LEVEL) return false;
  const c = client();
  if (!c) return false;
  const { error } = await c.from('mentorships').update({ graduated: true }).match({ mentor_id: mentorId, pupil_id: pupilId });
  return !error;
}

/** Compute the mentor XP bonus to apply this combat tick.
 *  Returns 0 if no mentor/pupil is online. */
export const computeMentorXpBonus = (
  myId: string,
  mentorships: MentorshipRow[],
  presentPlayerIds: Set<string>
): number => {
  for (const m of mentorships) {
    if (m.graduated) continue;
    if (m.mentor_id === myId && presentPlayerIds.has(m.pupil_id)) return MENTOR_XP_BONUS;
    if (m.pupil_id === myId && presentPlayerIds.has(m.mentor_id)) return MENTOR_XP_BONUS;
  }
  return 0;
};
