export type EventStatus = 'BUSY' | 'SWAPPABLE' | 'SWAP_PENDING';
export type SwapRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Profile {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Event {
  id: string;
  user_id: string;
  title: string;
  start_time: string;
  end_time: string;
  status: EventStatus;
  created_at: string;
  updated_at: string;
}

export interface SwapRequest {
  id: string;
  requester_id: string;
  requester_slot_id: string;
  receiver_id: string;
  receiver_slot_id: string;
  status: SwapRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface EventWithProfile extends Event {
  profiles: Profile;
}

export interface SwapRequestWithDetails extends SwapRequest {
  requester: Profile;
  requester_slot: Event;
  receiver: Profile;
  receiver_slot: Event;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          name: string;
          email: string;
        };
        Update: {
          name?: string;
          email?: string;
        };
      };
      events: {
        Row: Event;
        Insert: {
          user_id: string;
          title: string;
          start_time: string;
          end_time: string;
          status?: EventStatus;
        };
        Update: {
          title?: string;
          start_time?: string;
          end_time?: string;
          status?: EventStatus;
        };
      };
      swap_requests: {
        Row: SwapRequest;
        Insert: {
          requester_id: string;
          requester_slot_id: string;
          receiver_id: string;
          receiver_slot_id: string;
          status?: SwapRequestStatus;
        };
        Update: {
          status?: SwapRequestStatus;
        };
      };
    };
  };
}
