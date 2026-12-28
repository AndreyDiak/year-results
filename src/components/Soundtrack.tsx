import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import './Soundtrack.css';
import pageTurn from '../../assets/sounds/page-turn.mp3?url';

type Playback = 'loading' | 'playing' | 'blocked' | 'off' | 'error';

export type SoundtrackHandle = { stop: () => void };

export function Soundtrack({ src, label, controller }: { src: string; label: string; controller: Ref<SoundtrackHandle> }) {
  const audio = useRef<HTMLAudioElement>(null);
  const pageSound = useRef<HTMLAudioElement>(null);
  const wanted = useRef(true);
  const request = useRef(0);
  const confirmedPlayback = useRef(false);
  const [status, setStatus] = useState<Playback>('loading');
  const confirmPlayback = useCallback(() => {
    const player = audio.current;
    if (!player || player.paused || player.muted || player.volume === 0 || player.readyState < 2) return false;
    if (!wanted.current) { player.pause(); return false; }
    confirmedPlayback.current = true;
    setStatus('playing');
    return true;
  }, []);

  const play = useCallback(() => {
    const player = audio.current;
    if (!player || !wanted.current || document.hidden) return;
    const id = ++request.current;
    setStatus('loading');
    // The browser decides whether audio can start without a user gesture.
    void player.play().then(() => {
      if (id === request.current) {
        confirmPlayback();
      }
    }).catch((error: unknown) => {
      if (id !== request.current) return;
      if (confirmPlayback()) return;
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setStatus(error instanceof DOMException && error.name === 'NotAllowedError' ? 'blocked' : 'error');
    });
  }, [confirmPlayback]);

  useEffect(() => {
    const player = pageSound.current;
    if (!player) return;
    player.volume = 0.55;
    const onButtonClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('button, [role="button"], input[type="button"], input[type="submit"]');
      if (!button || !button.closest('.app') || button.getAttribute('aria-disabled') === 'true' || button.hasAttribute('disabled')) return;
      const enabling = button.matches('.sound-toggle') && !wanted.current;
      if ((!wanted.current && !enabling) || document.hidden) return;
      player.pause();
      player.currentTime = 0;
      void player.play().catch(() => { /* An optional effect must never interrupt navigation. */ });
    };
    document.addEventListener('click', onButtonClick, true);
    return () => { document.removeEventListener('click', onButtonClick, true); player.pause(); };
  }, []);

  useImperativeHandle(controller, () => ({
    stop() {
      ++request.current;
      const player = audio.current;
      if (!player) return;
      player.pause();
      player.currentTime = 0;
    },
  }), []);

  useLayoutEffect(() => {
    const player = audio.current;
    if (!player) return;
    ++request.current;
    player.pause();
    player.src = src;
    player.load();
    if (wanted.current) play();
    return () => {
      ++request.current;
      player.pause();
      player.removeAttribute('src');
      player.load();
    };
  }, [src, play]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) { ++request.current; audio.current?.pause(); pageSound.current?.pause(); }
      else play();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [play]);

  useEffect(() => {
    if (status !== 'blocked') return;
    const retry = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.sound-toggle')) return;
      play();
    };
    document.addEventListener('click', retry, true);
    document.addEventListener('keydown', retry, true);
    return () => {
      document.removeEventListener('click', retry, true);
      document.removeEventListener('keydown', retry, true);
    };
  }, [status, play]);

  const disable = () => {
    wanted.current = false;
    ++request.current;
    audio.current?.pause();
    pageSound.current?.pause();
    setStatus('off');
  };
  const enable = () => {
    wanted.current = true;
    // This call stays inside the click handler to unlock audio on mobile browsers.
    play();
  };
  const playing = status === 'playing';

  return <>
    <audio ref={pageSound} src={pageTurn} preload="auto" aria-hidden="true" data-ui-sound="page-turn"/>
    <audio ref={audio} loop preload="auto" aria-hidden="true"
      onPlaying={() => { ++request.current; confirmPlayback(); }}
      onTimeUpdate={() => { if (!confirmedPlayback.current) confirmPlayback(); }}
      onError={() => { ++request.current; if (!confirmPlayback()) setStatus('error'); }} />
    <button className="sound-toggle" type="button" onClick={playing ? disable : enable}
      aria-label={playing ? 'Выключить музыку' : 'Включить музыку'} aria-pressed={playing}
      title={`${label} · ${playing ? 'Музыка включена' : 'Включить музыку'}`}>
      {playing ? <Volume2 size={19}/> : <VolumeX size={19}/>}
    </button>
    {status === 'error' && <p className="sound-error" role="status">Не удалось загрузить музыку. Нажми на значок звука, чтобы повторить.</p>}
  </>;
}
