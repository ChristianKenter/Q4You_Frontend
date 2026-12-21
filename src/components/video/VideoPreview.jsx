import { useRef, useState } from "react";
import ErrorBanner from "../ErrorBanner";
import styles from "./VideoPreview.module.css";

function VideoPreview({ video, allowDownload = true, leftAction, rightActions, error }) {
  const player = useRef(null);
  const frame = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [muted, setMuted] = useState(false);

  function togglePlay() {
    if (player.current.paused) {
      player.current.play().catch(() => setPlaying(false));
    } else {
      player.current.pause();
    }
  }

  function seek(event) {
    player.current.currentTime = Number(event.target.value);
    setTime(player.current.currentTime);
  }

  function toggleMute() {
    player.current.muted = !player.current.muted;
    setMuted(player.current.muted);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await frame.current.requestFullscreen();
    } catch {
      return;
    }
  }

  return (
    <section className={styles.watch} data-player-page="" data-full-player="">
      <div className={styles.bar}>
        <div className={styles.left}>{leftAction}</div>
        <div className={styles.right}>{rightActions}</div>
      </div>

      <div className={styles.screen}>
        <div className={styles.frame} ref={frame}>
          <video ref={player} src={video.url} playsInline preload="metadata"
            onClick={togglePlay}
            onContextMenu={allowDownload ? undefined : event => event.preventDefault()}
            onLoadedMetadata={event => {
              const length = event.currentTarget.duration;
              setDuration(Number.isFinite(length) ? length : 0);
            }}
            onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
          <div className={styles.controls}>
            <button onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M6 4h4v16H6z M14 4h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}
              </svg>
            </button>
            <input type="range" min="0" max={duration || 0} step="0.1" value={time} onChange={seek} aria-label="Video progress" />
            <button onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
                {muted ? <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="2" /> :
                  <path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
              </svg>
            </button>
            <button onClick={toggleFullscreen} aria-label="Fullscreen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <ErrorBanner message={error} />
    </section>
  );
}

export default VideoPreview;
