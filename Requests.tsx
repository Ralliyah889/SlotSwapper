import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle, XCircle, ArrowLeftRight } from 'lucide-react';
import { swapsApi } from '../../lib/api/swaps';
import { formatDateTime } from '../../lib/utils';

export const Requests: React.FC = () => {
  const [incomingRequests, setIncomingRequests] = useState<any[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const [incoming, outgoing] = await Promise.all([
        swapsApi.getIncomingRequests(),
        swapsApi.getOutgoingRequests()
      ]);
      setIncomingRequests(incoming);
      setOutgoingRequests(outgoing);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleRespond = async (requestId: string, accept: boolean) => {
    if (!accept && !confirm('Are you sure you want to reject this swap request?')) {
      return;
    }

    setProcessingId(requestId);
    setError('');

    try {
      await swapsApi.respondToSwapRequest(requestId, accept);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process request');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      ACCEPTED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Swap Requests</h2>
        <button
          onClick={loadRequests}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading requests...</p>
        </div>
      ) : (
        <>
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Incoming Requests ({incomingRequests.length})
            </h3>
            {incomingRequests.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <p className="text-gray-600">No incoming requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="border-2 border-blue-200 bg-blue-50 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          <span className="font-medium">{request.requester.name}</span> wants to
                          swap
                        </p>
                        {getStatusBadge(request.status)}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 items-center">
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-500 mb-1">Their Slot</p>
                        <p className="font-medium text-gray-900">{request.requester_slot.title}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDateTime(request.requester_slot.start_time)}
                        </p>
                      </div>

                      <div className="flex justify-center">
                        <ArrowLeftRight className="w-6 h-6 text-gray-400" />
                      </div>

                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-500 mb-1">Your Slot</p>
                        <p className="font-medium text-gray-900">{request.receiver_slot.title}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDateTime(request.receiver_slot.start_time)}
                        </p>
                      </div>
                    </div>

                    {request.status === 'PENDING' && (
                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() => handleRespond(request.id, false)}
                          disabled={processingId === request.id}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition disabled:opacity-50 font-medium"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                        <button
                          onClick={() => handleRespond(request.id, true)}
                          disabled={processingId === request.id}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50 font-medium"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Accept
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Outgoing Requests ({outgoingRequests.length})
            </h3>
            {outgoingRequests.length === 0 ? (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <p className="text-gray-600">No outgoing requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {outgoingRequests.map((request) => (
                  <div
                    key={request.id}
                    className="border-2 border-gray-200 bg-gray-50 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">
                          Sent to <span className="font-medium">{request.receiver.name}</span>
                        </p>
                        {getStatusBadge(request.status)}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 items-center">
                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-500 mb-1">Your Slot</p>
                        <p className="font-medium text-gray-900">{request.requester_slot.title}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDateTime(request.requester_slot.start_time)}
                        </p>
                      </div>

                      <div className="flex justify-center">
                        <ArrowLeftRight className="w-6 h-6 text-gray-400" />
                      </div>

                      <div className="bg-white rounded p-3">
                        <p className="text-xs text-gray-500 mb-1">Their Slot</p>
                        <p className="font-medium text-gray-900">{request.receiver_slot.title}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {formatDateTime(request.receiver_slot.start_time)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
