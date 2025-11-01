import React, { useEffect, useState } from 'react';
import { RefreshCw, ArrowLeftRight, User } from 'lucide-react';
import { eventsApi } from '../../lib/api/events';
import { formatDateTime } from '../../lib/utils';
import { SwapModal } from './SwapModal';

export const Marketplace: React.FC = () => {
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<any>(null);

  const loadSwappableSlots = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await eventsApi.getSwappableSlots();
      setSlots(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwappableSlots();
  }, []);

  const handleSwapSuccess = () => {
    loadSwappableSlots();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Marketplace</h2>
        <button
          onClick={loadSwappableSlots}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <p className="text-gray-600">
        Browse available time slots from other users and request a swap
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading available slots...</p>
        </div>
      ) : slots.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <ArrowLeftRight className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No swappable slots available at the moment</p>
          <p className="text-sm text-gray-500 mt-2">Check back later or ask others to mark their slots as swappable</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="border-2 border-green-300 bg-green-50 rounded-lg p-4 transition hover:shadow-md"
            >
              <h3 className="font-semibold text-lg text-gray-800 mb-2">{slot.title}</h3>

              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">{formatDateTime(slot.start_time)}</p>
                <div className="flex items-center text-sm text-gray-600">
                  <User className="w-4 h-4 mr-2" />
                  <span>{slot.profiles?.name || 'Unknown'}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedSlot(slot)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition font-medium"
              >
                <ArrowLeftRight className="w-4 h-4" />
                Request Swap
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedSlot && (
        <SwapModal
          targetSlot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onSuccess={handleSwapSuccess}
        />
      )}
    </div>
  );
};
