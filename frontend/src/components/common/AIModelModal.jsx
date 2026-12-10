import React, { useState, useEffect } from 'react';
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { checkAiServiceStatus } from '../../services/aiService';

export default function AIModelModal({ isOpen, onClose, onConfigSaved }) {
  const [isTesting, setIsTesting] = useState(false);
  const [statusResult, setStatusResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      handleCheckStatus();
    }
  }, [isOpen]);

  const handleCheckStatus = async () => {
    setIsTesting(true);
    const result = await checkAiServiceStatus();
    setIsTesting(false);
    setStatusResult(result);
    if (onConfigSaved) onConfigSaved();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Evaluation Service Status"
      description="Live health and configuration reported by the Spring Boot and FastAPI backend."
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Connection Status
            </span>
            {isTesting ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-700" />
                Checking...
              </span>
            ) : statusResult?.state === 'READY' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Ready (Verified)
              </span>
            ) : statusResult?.state === 'DEGRADED' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <AlertCircle className="w-4 h-4" />
                Degraded
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="w-4 h-4" />
                Unavailable
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block">Provider</span>
              <span className="font-semibold text-slate-900 capitalize">
                {statusResult?.provider || 'Groq'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Active Model</span>
              <span className="font-mono text-[11px] font-semibold text-slate-900 break-all">
                {statusResult?.model || 'Not reported'}
              </span>
            </div>
          </div>

          {statusResult && !statusResult.success && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {statusResult.error || 'AI service is currently unreachable.'}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 p-3.5 flex items-start gap-2.5 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            API credentials and model routing are managed securely on the server inside{' '}
            <code className="px-1 py-0.5 rounded bg-slate-100 text-slate-800">ai-service/.env</code>.
            No API secrets are stored in the browser.
          </p>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
          <Button
            variant="secondary"
            size="sm"
            icon={isTesting ? RefreshCw : Cpu}
            disabled={isTesting}
            onClick={handleCheckStatus}
          >
            {isTesting ? 'Checking...' : 'Re-check Connection'}
          </Button>
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
