import { useState, useEffect } from 'react';
import {
  subscribeToSyncStatus,
  pushAllLocalDataToFirestore,
  SyncState,
} from '../../services/firestoreSync';
import { Cloud, CheckCircle2, RefreshCw, AlertCircle, Database } from 'lucide-react';

export function FirebaseSyncBadge({ compact = false }: { compact?: boolean }) {
  const [syncState, setSyncState] = useState<SyncState>({
    status: 'connecting',
    lastSyncedAt: null,
    errorMessage: null,
    projectId: 'olympus-fitness-916c3',
  });
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToSyncStatus((st) => setSyncState(st));
    return () => unsubscribe();
  }, []);

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await pushAllLocalDataToFirestore();
      setSyncFeedback(res.message);
      setTimeout(() => setSyncFeedback(null), 4000);
    } catch (err: any) {
      setSyncFeedback(err?.message || 'Sync failed');
    } finally {
      setIsManualSyncing(false);
    }
  };

  const isConnected = syncState.status === 'connected';
  const isSyncing = syncState.status === 'syncing' || isManualSyncing;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-[11px] text-slate-700 font-mono">
        <span
          className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
          }`}
        />
        <span className="truncate max-w-[130px] font-medium text-slate-800">
          {syncState.projectId}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-2xs">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-black text-amber-400 border border-amber-400/40">
          <Database className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              Cloud Database (Firebase Firestore)
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {isConnected ? 'LIVE CLOUD CONNECTED' : 'CONNECTING...'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
            Project: <strong className="text-slate-700">{syncState.projectId}</strong>
            {syncState.lastSyncedAt && ` · Synced at ${syncState.lastSyncedAt}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto">
        {syncFeedback && (
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 animate-in fade-in">
            {syncFeedback}
          </span>
        )}
        <button
          type="button"
          onClick={handleManualSync}
          disabled={isSyncing}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-black text-amber-400 transition-all flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
          title="Push all gym records (users, attendance, products, sales, dues) to Firebase Firestore"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing...' : 'Sync to Firebase'}</span>
        </button>
      </div>
    </div>
  );
}
