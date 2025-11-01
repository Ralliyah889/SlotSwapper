import { supabase } from '../supabase';
import type { SwapRequest } from '../types';

export const swapsApi = {
  async createSwapRequest(mySlotId: string, theirSlotId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const mySlot = await supabase
      .from('events')
      .select('*')
      .eq('id', mySlotId)
      .maybeSingle();

    const theirSlot = await supabase
      .from('events')
      .select('*')
      .eq('id', theirSlotId)
      .maybeSingle();

    if (!mySlot.data || !theirSlot.data) {
      throw new Error('One or both slots not found');
    }

    if (mySlot.data.status !== 'SWAPPABLE') {
      throw new Error('Your slot must be swappable');
    }

    if (theirSlot.data.status !== 'SWAPPABLE') {
      throw new Error('Their slot must be swappable');
    }

    if (mySlot.data.user_id !== user.id) {
      throw new Error('You do not own this slot');
    }

    await supabase
      .from('events')
      .update({ status: 'SWAP_PENDING' })
      .eq('id', mySlotId);

    await supabase
      .from('events')
      .update({ status: 'SWAP_PENDING' })
      .eq('id', theirSlotId);

    const { data, error } = await supabase
      .from('swap_requests')
      .insert({
        requester_id: user.id,
        requester_slot_id: mySlotId,
        receiver_id: theirSlot.data.user_id,
        receiver_slot_id: theirSlotId,
        status: 'PENDING'
      })
      .select()
      .single();

    if (error) {
      await supabase
        .from('events')
        .update({ status: 'SWAPPABLE' })
        .in('id', [mySlotId, theirSlotId]);
      throw error;
    }

    return data as SwapRequest;
  },

  async respondToSwapRequest(requestId: string, accept: boolean) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: request, error: fetchError } = await supabase
      .from('swap_requests')
      .select('*')
      .eq('id', requestId)
      .maybeSingle();

    if (fetchError || !request) {
      throw new Error('Swap request not found');
    }

    if (request.receiver_id !== user.id) {
      throw new Error('You are not authorized to respond to this request');
    }

    if (request.status !== 'PENDING') {
      throw new Error('This request has already been processed');
    }

    if (!accept) {
      await supabase
        .from('swap_requests')
        .update({ status: 'REJECTED' })
        .eq('id', requestId);

      await supabase
        .from('events')
        .update({ status: 'SWAPPABLE' })
        .in('id', [request.requester_slot_id, request.receiver_slot_id]);

      return { success: true, accepted: false };
    }

    const { data: requesterSlot } = await supabase
      .from('events')
      .select('*')
      .eq('id', request.requester_slot_id)
      .single();

    const { data: receiverSlot } = await supabase
      .from('events')
      .select('*')
      .eq('id', request.receiver_slot_id)
      .single();

    if (!requesterSlot || !receiverSlot) {
      throw new Error('One or both slots not found');
    }

    await supabase
      .from('events')
      .update({
        user_id: receiverSlot.user_id,
        status: 'BUSY'
      })
      .eq('id', request.requester_slot_id);

    await supabase
      .from('events')
      .update({
        user_id: requesterSlot.user_id,
        status: 'BUSY'
      })
      .eq('id', request.receiver_slot_id);

    await supabase
      .from('swap_requests')
      .update({ status: 'ACCEPTED' })
      .eq('id', requestId);

    return { success: true, accepted: true };
  },

  async getMySwapRequests() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('swap_requests')
      .select(`
        *,
        requester:requester_id (
          id,
          name,
          email
        ),
        receiver:receiver_id (
          id,
          name,
          email
        ),
        requester_slot:requester_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        ),
        receiver_slot:receiver_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        )
      `)
      .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getIncomingRequests() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('swap_requests')
      .select(`
        *,
        requester:requester_id (
          id,
          name,
          email
        ),
        receiver:receiver_id (
          id,
          name,
          email
        ),
        requester_slot:requester_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        ),
        receiver_slot:receiver_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        )
      `)
      .eq('receiver_id', user.id)
      .eq('status', 'PENDING')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getOutgoingRequests() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('swap_requests')
      .select(`
        *,
        requester:requester_id (
          id,
          name,
          email
        ),
        receiver:receiver_id (
          id,
          name,
          email
        ),
        requester_slot:requester_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        ),
        receiver_slot:receiver_slot_id (
          id,
          title,
          start_time,
          end_time,
          status
        )
      `)
      .eq('requester_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
};
