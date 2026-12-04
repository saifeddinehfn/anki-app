'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function useSpeech() {
  const [playing, setPlaying] = useState(null), [error, setError] = useState('');
  const [voices, setVoices] = useState([]), [voiceURI, setVoiceURI] = useState('');
  const audio = useRef(null), generation = useRef(0), current = useRef(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return () => { generation.current++; audio.current?.pause(); };
    const update = () => setVoices(synth.getVoices().filter(v => /^fr[-_]/i.test(v.lang) || v.lang === 'fr'));
    update(); synth.addEventListener('voiceschanged', update);
    return () => { synth.removeEventListener('voiceschanged', update); generation.current++; synth.cancel(); audio.current?.pause(); };
  }, []);
  const stop = useCallback(() => {
    generation.current++; audio.current?.pause(); audio.current = null;
    window.speechSynthesis?.cancel(); current.current = null; setPlaying(null);
  }, []);
  const speak = useCallback((text, { id = text, rate = 1, audioUrl = null, repeat = 1 } = {}) => {
    stop(); setError('');
    if (!text?.trim()) return;
    const turn = generation.current;
    setPlaying(id);
    if (audioUrl) {
      const player = new Audio(audioUrl); player.playbackRate = rate; audio.current = player;
      player.onended = () => { if (turn === generation.current) setPlaying(null); };
      player.onerror = () => { if (turn === generation.current) { setPlaying(null); setError('Cet audio est indisponible. Choisissez « Voix de l’appareil ».'); } };
      player.play().catch(() => { if (turn === generation.current) { setPlaying(null); setError('Touchez de nouveau Écouter pour lancer le son.'); } });
      return;
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { setPlaying(null); setError('La lecture vocale est indisponible dans ce navigateur. Essayez Safari.'); return; }
    const all = window.speechSynthesis.getVoices();
    const voice = all.find(v => v.voiceURI === voiceURI) || all.find(v => v.lang === 'fr-FR') || all.find(v => /^fr[-_]/i.test(v.lang));
    const units = text.match(/[^.!?\n]+[.!?\n]*/g) || [text];
    const queue = Array.from({ length: Math.max(1, Math.min(3, repeat)) }, () => units).flat();
    function next(index) {
      if (generation.current !== turn) return;
      if (index >= queue.length) { setPlaying(null); current.current = null; return; }
      const utterance = new SpeechSynthesisUtterance(queue[index]);
      current.current = utterance;
      utterance.lang = 'fr-FR'; utterance.rate = Math.max(.6, Math.min(1.2, rate));
      if (voice) utterance.voice = voice;
      utterance.onend = () => next(index + 1);
      utterance.onerror = e => { if (generation.current === turn) { setPlaying(null); if (e.error !== 'canceled' && e.error !== 'interrupted') setError('Le son n’a pas démarré. Vérifiez le volume et réessayez.'); } };
      window.speechSynthesis.speak(utterance);
    }
    next(0);
  }, [stop, voiceURI]);
  return { speak, stop, playing, error, voices, voiceURI, setVoiceURI };
}
