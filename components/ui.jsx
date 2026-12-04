'use client';
import { useEffect, useRef, useState } from 'react';

const icons = {
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/></>,
  cards: <><rect x="6" y="5" width="14" height="16" rx="3"/><path d="M3 16V5a3 3 0 0 1 3-3h10M10 10h6m-6 4h4"/></>,
  book: <><path d="M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/></>,
  headphones: <><path d="M3 13v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="11" width="4" height="9" rx="2"/><rect x="17" y="11" width="4" height="9" rx="2"/></>,
  mic: <><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></>,
  chat: <><path d="M21 11a9 9 0 0 1-9 9 11 11 0 0 1-4-1l-6 2 2-6a9 9 0 1 1 17-4Z"/><path d="M8 9h8m-8 4h5"/></>,
  path: <><circle cx="6" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M9 5h7a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h7"/></>,
  spark: <><path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z"/></>,
  volume: <><path d="m11 4-6 5H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></>,
  play: <path d="m8 4 12 8-12 8Z"/>,
  pause: <><path d="M8 5v14M16 5v14"/></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  close: <path d="m6 6 12 12M6 18 18 6"/>,
  settings: <><path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="3"/><circle cx="16" cy="17" r="3"/></>,
  search: <><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
  flame: <path d="M13 2c2 5-1 6-1 9 2-1 3-3 3-5 4 4 6 7 5 11a8 8 0 0 1-16-2c0-4 3-7 5-9-1 4 1 5 2 5-1-5 2-6 2-9Z"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  back: <path d="m14 5-7 7 7 7"/>,
  trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></>,
  edit: <><path d="m16 3 5 5L8 21H3v-5ZM14 5l5 5"/></>,
  upload: <><path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/></>,
  download: <><path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/></>,
  repeat: <><path d="M3 10V5h5m-5 0a9 9 0 0 1 16 4M21 14v5h-5m5 0A9 9 0 0 1 5 15"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18m-13 4h2m4 0h2"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  shield: <><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z"/><path d="m8 12 3 3 5-6"/></>,
};
export function Icon({ name, size = 22, ...props }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{icons[name] || icons.spark}</svg>;
}
export function Arabic({ children, className = '' }) { return children ? <span lang="ar" dir="rtl" className={'arabic ' + className}>{children}</span> : null; }
export function Button({ children, icon, tone = 'primary', className = '', ...props }) {
  return <button type="button" className={'button ' + tone + ' ' + className} {...props}>{icon && <Icon name={icon}/>}<span>{children}</span></button>;
}
export function IconButton({ name, label, className = '', ...props }) {
  return <button type="button" aria-label={label} title={label} className={'icon-button ' + className} {...props}><Icon name={name}/></button>;
}
export function Pill({ children, tone = 'blue' }) { return <span className={'pill ' + tone}>{children}</span>; }
export function Empty({ icon = 'book', title, children, action }) { return <div className="empty"><span className="empty-icon"><Icon name={icon} size={32}/></span><h2>{title}</h2><div className="muted">{children}</div>{action}</div>; }
export function Sheet({ title, children, onClose, wide = false }) {
  const ref = useRef(null), heading = useRef(null);
  useEffect(() => {
    const dialog = ref.current, previous = document.activeElement;
    dialog.showModal();
    const frame = requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { cancelAnimationFrame(frame); dialog.close(); document.body.style.overflow = old; previous?.focus?.({ preventScroll: true }); };
  }, []);
  return <dialog ref={ref} className={'sheet' + (wide ? ' wide' : '')} aria-labelledby="sheet-title" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}>
    <div className="sheet-inner">
      <div className="sheet-handle"/><header className="sheet-header"><h2 id="sheet-title" tabIndex={-1} ref={heading}>{title}</h2><IconButton name="close" label="Fermer" onClick={onClose}/></header>
      <div className="sheet-body">{children}</div>
    </div>
  </dialog>;
}
export function ProgressRing({ value, label, size = 76 }) {
  const bounded = Math.max(0, Math.min(100, value || 0));
  return <div className="progress-ring" style={{ width: size, height: size }} role="img" aria-label={label}><svg width={size} height={size} viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="none" stroke="currentColor" strokeWidth="6" opacity=".15"/><circle cx="40" cy="40" r="33" fill="none" stroke="currentColor" strokeWidth="6" pathLength="100" strokeDasharray={bounded + ' 100'} strokeLinecap="round" transform="rotate(-90 40 40)"/></svg><strong>{Math.round(bounded)}<small>%</small></strong></div>;
}
export function Recorder({ onRecorded, compact = false }) {
  const recorder = useRef(null), stream = useRef(null), chunks = useRef([]), mounted = useRef(true), startTime = useRef(0), objectUrl = useRef('');
  const [status, setStatus] = useState('idle'), [seconds, setSeconds] = useState(0), [url, setUrl] = useState(''), [error, setError] = useState('');
  function release() { stream.current?.getTracks().forEach(t => t.stop()); stream.current = null; }
  function stop() { if (recorder.current?.state === 'recording') recorder.current.stop(); release(); }
  useEffect(() => {
    mounted.current = true;
    const hide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hide);
    return () => { mounted.current = false; stop(); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); document.removeEventListener('visibilitychange', hide); };
  }, []);
  useEffect(() => {
    if (status !== 'recording') return;
    const timer = setInterval(() => { const elapsed = Math.floor((Date.now() - startTime.current) / 1000); setSeconds(elapsed); if (elapsed >= 180) stop(); }, 250);
    return () => clearInterval(timer);
  }, [status]);
  async function start() {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setError('Le micro nécessite Safari récent et une connexion HTTPS. Vous pouvez aussi parler à voix haute et écrire votre réponse.'); return; }
    setStatus('requesting');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || document.hidden) { media.getTracks().forEach(t => t.stop()); if (mounted.current) setStatus('idle'); return; }
      stream.current = media;
      const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(media, type ? { mimeType: type } : {});
      recorder.current = rec; chunks.current = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.current.push(e.data); };
      rec.onerror = () => { release(); if (mounted.current) { setStatus('idle'); setError('Enregistrement interrompu. Réessayez ou utilisez la réponse écrite.'); } };
      rec.onstop = () => {
        release();
        if (!mounted.current) return;
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/mp4' });
        if (!blob.size) { setStatus('idle'); setError('Aucun son enregistré. Vérifiez l’accès au microphone.'); return; }
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = URL.createObjectURL(blob); setUrl(objectUrl.current); setStatus('ready');
        onRecorded?.({ seconds: Math.floor((Date.now() - startTime.current) / 1000), blob });
      };
      rec.start(); startTime.current = Date.now(); setSeconds(0); setStatus('recording');
    } catch (err) {
      release(); if (!mounted.current) return;
      setStatus('idle');
      setError(err.name === 'NotAllowedError' ? 'Micro refusé. Sur iPhone, autorisez le microphone dans les réglages du site Safari, puis réessayez.' : 'Le micro est indisponible ou déjà utilisé. Réessayez après avoir fermé les autres enregistrements.');
    }
  }
  return <div className={'recorder ' + (compact ? 'compact' : '')}>
    <div className="row wrap">
      <Button tone={status === 'recording' ? 'danger' : 'secondary'} icon={status === 'recording' ? 'stop' : 'mic'} onClick={status === 'recording' ? stop : start} disabled={status === 'requesting'}>{status === 'recording' ? 'Arrêter · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : status === 'requesting' ? 'Autorisation du micro…' : url ? 'Réenregistrer' : 'M’enregistrer'}</Button>
      {status === 'recording' && <span className="recording-dot" aria-label="Enregistrement en cours"/>}
    </div>
    {url && status !== 'recording' && <div className="recording-result"><audio controls src={url} aria-label="Écouter mon enregistrement"/><a download={'mon-francais.' + (recorder.current?.mimeType.includes('webm') ? 'webm' : 'm4a')} href={url} className="text-button">Télécharger mon audio</a></div>}
    {error && <p className="notice error" role="alert">{error}</p>}
    <p className="caption">3 min maximum · Audio privé sur cet appareil. Téléchargez-le pour le conserver.</p>
  </div>;
}
