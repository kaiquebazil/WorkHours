import { supabase } from './supabase';
import { getMonthDateRange } from './dateUtils';

export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateUserProfile(userId: string, updates: any) {
  const { error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function createUserProfile(userId: string, data: any) {
  const { error } = await supabase
    .from('user_profiles')
    .insert({
      user_id: userId,
      ...data,
    });

  if (error) throw error;
}

export async function getWorkEntries(userId: string, month: Date) {
  const { start, end } = getMonthDateRange(month);

  const { data, error } = await supabase
    .from('work_entries')
    .select('*')
    .eq('user_id', userId)
    .gte('entry_date', start.toISOString().split('T')[0])
    .lte('entry_date', end.toISOString().split('T')[0])
    .order('entry_date', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createWorkEntry(userId: string, entry: any) {
  const { error } = await supabase
    .from('work_entries')
    .upsert({
      user_id: userId,
      ...entry,
    });

  if (error) throw error;
}

export async function getHolidays(userId: string, month: Date) {
  const { start, end } = getMonthDateRange(month);

  const { data, error } = await supabase
    .from('holidays')
    .select('*')
    .eq('user_id', userId)
    .gte('holiday_date', start.toISOString().split('T')[0])
    .lte('holiday_date', end.toISOString().split('T')[0])
    .order('holiday_date', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function addHoliday(userId: string, date: string, name?: string) {
  const { error } = await supabase
    .from('holidays')
    .insert({
      user_id: userId,
      holiday_date: date,
      holiday_name: name || 'Feriado',
    });

  if (error) throw error;
}

export async function deleteHoliday(id: string) {
  const { error } = await supabase
    .from('holidays')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
