import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, ExternalLink, Mail, X } from 'lucide-react';
import { DESIGNER_PROFILE } from '../data/portfolioData';
import { validateContactNote, type ContactNoteInput } from '../utils/portfolioLogic';

interface ContactNoteModalProps {
  open: boolean;
  onClose: () => void;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for sandboxed iframes
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function ContactNoteModal({ open, onClose }: ContactNoteModalProps) {
  const [form, setForm] = useState<ContactNoteInput>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactNoteInput, string>>>({});
  const [readyToSend, setReadyToSend] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedNote, setCopiedNote] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const trimmedName = form.name.trim();
  const trimmedEmail = form.email.trim();
  const trimmedMessage = form.message.trim();

  const subjectText = `Portfolio note from ${trimmedName || 'a visitor'}`;
  const bodyText = `${trimmedMessage || 'Hi Aryan,'}\n\n— ${trimmedName || 'Visitor'}${
    trimmedEmail ? ` (${trimmedEmail})` : ''
  }`;
  const fullFormattedNote = `To: ${DESIGNER_PROFILE.email}\nSubject: ${subjectText}\n\n${bodyText}`;

  // Opens a pre-filled Gmail compose tab reliably across browsers and preview iframes.
  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    DESIGNER_PROFILE.email
  )}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;

  const mailtoHref = `mailto:${DESIGNER_PROFILE.email}?subject=${encodeURIComponent(
    subjectText
  )}&body=${encodeURIComponent(bodyText)}`;

  const handleCopyEmail = async () => {
    const ok = await copyTextSafe(DESIGNER_PROFILE.email);
    if (ok) {
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const handleCopyNote = async () => {
    const ok = await copyTextSafe(fullFormattedNote);
    if (ok) {
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2000);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateContactNote(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setReadyToSend(true);
  };

  const resetAndClose = () => {
    setReadyToSend(false);
    setErrors({});
    setCopiedEmail(false);
    setCopiedNote(false);
    setForm({ name: '', email: '', message: '' });
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/45 p-4 backdrop-blur-[3px]"
      onClick={resetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div
        className="modal-rise w-full max-w-[540px] rounded-xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="contact-modal-title"
              className="font-display text-[26px] font-light tracking-[-0.025em] text-[#141414]"
            >
              {readyToSend ? 'Ready to send' : 'Leave a quick note'}
            </h2>
            <p className="mt-1 text-[14px] text-neutral-500">
              To {DESIGNER_PROFILE.email}.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close message form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-[#141414]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {readyToSend ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-lg border border-neutral-200 bg-[#FCFCFA] p-4 text-[13.5px] leading-[1.6] text-neutral-700">
              <div className="mb-2 text-[12px] text-neutral-500">
                <span className="font-medium text-neutral-700">Subject:</span> {subjectText}
              </div>
              <p className="whitespace-pre-wrap text-[#141414]">{bodyText}</p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={gmailComposeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#141414] px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-neutral-800"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Send in Gmail</span>
              </a>
              <button
                type="button"
                onClick={handleCopyNote}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#141414] transition-colors hover:bg-neutral-50"
              >
                {copiedNote ? (
                  <>
                    <Check className="h-4 w-4 text-[#3F6248]" />
                    <span>Note copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy note</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12.5px] text-neutral-500">
              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={mailtoHref}
                  target="_top"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-[#141414]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Use default mail app</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 transition-colors hover:text-[#141414]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3F6248]" />
                      <span>Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setReadyToSend(false)}
                className="font-medium text-neutral-600 transition-colors hover:text-[#141414]"
              >
                Edit note
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="note-name" className="block text-[13px] font-medium text-neutral-700">
                Your name
              </label>
              <input
                id="note-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Alex Rivera"
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-[#FCFCFA] px-3.5 py-2.5 text-[14px] text-[#141414] outline-none transition-colors focus:border-[#141414]"
              />
              {errors.name && <p className="mt-1 text-[12px] text-[#B4543F]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="note-email" className="block text-[13px] font-medium text-neutral-700">
                Email address
              </label>
              <input
                id="note-email"
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, email: e.target.value }));
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="alex@studio.com"
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-[#FCFCFA] px-3.5 py-2.5 text-[14px] text-[#141414] outline-none transition-colors focus:border-[#141414]"
              />
              {errors.email && <p className="mt-1 text-[12px] text-[#B4543F]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="note-message" className="block text-[13px] font-medium text-neutral-700">
                Message
              </label>
              <textarea
                id="note-message"
                rows={4}
                value={form.message}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, message: e.target.value }));
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Tell me a little about what you are building..."
                className="mt-1.5 w-full resize-none rounded-md border border-neutral-300 bg-[#FCFCFA] px-3.5 py-2.5 text-[14px] text-[#141414] outline-none transition-colors focus:border-[#141414]"
              />
              {errors.message && <p className="mt-1 text-[12px] text-[#B4543F]">{errors.message}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={gmailComposeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-neutral-600 transition-colors hover:text-[#141414]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open in Gmail</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 text-[12.5px] text-neutral-500 transition-colors hover:text-[#141414]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#3F6248]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-2 text-[13.5px] font-medium text-neutral-600 transition-colors hover:text-[#141414]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-md bg-[#141414] px-5 py-2.5 text-[13.5px] font-medium text-white transition-transform duration-150 hover:bg-neutral-800 active:scale-[0.98]"
                >
                  <span>Prepare email</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
