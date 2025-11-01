import { supabase } from '../supabase';
import type { Event, EventStatus } from '../types';

export const eventsApi = {
  async getMyEvents(): Promise<Event[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('user_id', user.id)
      .order('start_time', { ascending: true });

    if (error) throw error;
    return (data || []) as Event[];
  },

  async getSwappableSlots() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        profiles (
          id,
          name,
          email
        )
      `)
      .eq('status', 'SWAPPABLE')
      .neq('user_id', user.id)
      .order('start_time', { ascending: true });

    if (error) throw error;
    return data;
  },

  async createEvent(event: {
    title: string;
    start_time: string;
    end_time: string;
    status?: EventStatus;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('events')
      .insert({
        ...event,
        user_id: user.id,
        status: event.status || 'BUSY'
      })
      .select()
      .single();

    if (error) throw error;
    return data as Event;
  },

  async updateEvent(eventId: string, updates: {
    title?: string;
    start_time?: string;
    end_time?: string;
    status?: EventStatus;
  }) {
    const { data, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', eventId)
      .select()
      .single();

    if (error) throw error;
    return data as Event;
  },

  async deleteEvent(eventId: string) {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId);

    if (error) throw error;
  },

  async getEventById(eventId: string) {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .maybeSingle();

    if (error) throw error;
    return data as Event | null;
  }
};
