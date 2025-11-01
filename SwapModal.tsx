import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { eventsApi } from '../../lib/api/events';
import { swapsApi } from '../../lib/api/swaps';
import type { Event } from '../../lib/types';
import { formatDateTime } from '../../lib/utils';

interface SwapModalProps {
  targetSlot: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const SwapModal: React.FC<SwapModalProps> = ({ targetSlot, onClose, onSuccess }) => {
  const [mySwappableSlots, setMySwappableSlots] = useState<Event[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMySwappableSlots();
  }, []);

  const loadMySwappableSlots = async () => {
    try {
      setLoading(true);
      const events = await eventsApi.getMyEvents();
      const swappable = events.filter((e) => e.status === 'SWAPPABLE');
      setMySwappableSlots(swappable);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your slots');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedSlotId) {
      setError('Please select a slot to offer');
      return;
    }

    setSubmitting(true);

    try {
      await swapsApi.createSwapRequest(selectedSlotId, targetSlot.id);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create swap request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">Request Swap</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-800 mb-2">You want to swap for:</h3>
            <p className="font-medium text-gray-900">{targetSlot.title}</p>
            <p className="text-sm text-gray-600 mt-1">{formatDateTime(targetSlot.start_time)}</p>
            <p className="text-sm text-gray-600">
              Owner: {targetSlot.profiles?.name || 'Unknown'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select one of your swappable slots to offer:
              </label>

              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-4 border-gray-300 border-t-blue-600"></div>
                </div>
              ) : mySwappableSlots.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
                  You don't have any swappable slots. Mark one of your events as swappable first.
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {mySwappableSlots.map((slot) => (
                    <label
                      key={slot.id}
                      className={`block border-2 rounded-lg p-4 cursor-pointer transition ${
                        selectedSlotId === slot.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="slot"
                        value={slot.id}
                        checked={selectedSlotId === slot.id}
                        onChange={(e) => setSelectedSlotId(e.target.value)}
                        className="mr-3"
                      />
                      <span className="font-medium">{slot.title}</span>
                      <p className="text-sm text-gray-600 ml-6 mt-1">
                        {formatDateTime(slot.start_time)}
                      </p>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !selectedSlotId || mySwappableSlots.length === 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {submitting ? 'Sending Request...' : 'Send Swap Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
