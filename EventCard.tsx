import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import type { Event } from '../../lib/types';
import { formatDate, formatTime } from '../../lib/utils';

interface EventCardProps {
  event: Event;
  onUpdateStatus: (eventId: string, status: 'BUSY' | 'SWAPPABLE') => void;
  onDelete: (eventId: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onUpdateStatus, onDelete }) => {
  const statusColors = {
    BUSY: 'bg-gray-100 border-gray-300',
    SWAPPABLE: 'bg-green-50 border-green-300',
    SWAP_PENDING: 'bg-yellow-50 border-yellow-300'
  };

  const statusTextColors = {
    BUSY: 'text-gray-700',
    SWAPPABLE: 'text-green-700',
    SWAP_PENDING: 'text-yellow-700'
  };

  return (
    <div className={`border-2 rounded-lg p-4 ${statusColors[event.status]} transition`}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-lg text-gray-800">{event.title}</h3>
        <button
          onClick={() => onDelete(event.id)}
          className="text-red-500 hover:text-red-700 transition"
          title="Delete event"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center text-gray-600 mb-2">
        <Clock className="w-4 h-4 mr-2" />
        <span className="text-sm">
          {formatDate(event.start_time)} • {formatTime(event.start_time)} - {formatTime(event.end_time)}
        </span>
      </div>

      <div className="flex items-center justify-between mt-3">
        <span className={`text-sm font-medium ${statusTextColors[event.status]}`}>
          {event.status === 'SWAP_PENDING' ? 'Swap Pending' : event.status}
        </span>

        {event.status !== 'SWAP_PENDING' && (
          <button
            onClick={() =>
              onUpdateStatus(event.id, event.status === 'BUSY' ? 'SWAPPABLE' : 'BUSY')
            }
            className={`px-3 py-1 rounded text-sm font-medium transition ${
              event.status === 'BUSY'
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-600 text-white hover:bg-gray-700'
            }`}
          >
            {event.status === 'BUSY' ? 'Make Swappable' : 'Mark as Busy'}
          </button>
        )}
      </div>
    </div>
  );
};
