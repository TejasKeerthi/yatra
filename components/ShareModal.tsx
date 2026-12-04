import React, { useState, useRef, useEffect } from 'react';
import { X, Link, Mail, Check, Copy } from 'lucide-react';
import gsap from 'gsap';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, url }) => {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && modalRef.current && backdropRef.current) {
      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      });
      gsap.from(modalRef.current, {
        scale: 0.95,
        opacity: 0,
        duration: 0.4,
        ease: 'power3.out',
      });
    } else if (!isOpen && backdropRef.current) {
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyFailed(false);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setCopyFailed(true);
    }
  };

  const handleEmail = () => {
    const subject = encodeURIComponent("Check out my Raah India Trip!");
    const body = encodeURIComponent(`Hey,\n\nI used Raah India to plan an amazing trip. Check out my itinerary here:\n\n${url}\n\nEnjoy!`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        ref={backdropRef}
        className="absolute inset-0 bg-slate-900/60 smooth-blur opacity-0"
        onClick={onClose}
      />

      {/* Modal */}
      <div ref={modalRef} className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl p-6 shadow-2xl smooth-scale-in border dark:border-slate-800">
        <button 
          onClick={onClose}
          aria-label="Close share dialog"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 smooth-hover"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Link size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Share your Trip</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Anyone with this link can view your itinerary.</p>
        </div>

        {/* Copy Link Section */}
        <div className="mb-6">
          <div className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <input 
              type="text" 
              aria-label="Trip link"
              readOnly 
              value={url}
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-600 dark:text-slate-300 outline-none px-2 font-medium truncate"
            />
            <button
              onClick={handleCopy}
              className={`
                p-2 rounded-lg text-sm font-semibold smooth-hover flex items-center gap-1.5
                ${copied 
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                  : 'bg-white dark:bg-slate-700 shadow-sm border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600'}
              `}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {copyFailed && <p role="alert" className="mb-4 text-sm">Select the link and copy it manually.</p>}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 gap-3">
          <button 
            onClick={handleEmail}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold bg-brand-600 text-white hover:bg-brand-700 smooth-hover shadow-lg shadow-brand-200 dark:shadow-none"
          >
            <Mail size={18} /> Send via Email
          </button>
        </div>
      </div>
    </div>
  );
};