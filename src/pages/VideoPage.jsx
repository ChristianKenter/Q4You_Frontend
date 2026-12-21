import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getVideo } from "../api/apiFacade";
import ErrorBanner from "../components/ErrorBanner";
import VideoPreview from "../components/video/VideoPreview";
import styles from "./VideoPage.module.css";

function VideoPage({ videos, loading, onRemove, onUnauthorized }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const video = videos.find(item => String(item.videoId) === id);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function load() {
      try {
        const blob = await getVideo(id);
        if (active) {
          objectUrl = URL.createObjectURL(blob);
          setUrl(objectUrl);
        }
      } catch (err) {
        if (active) setError(err.message);
      }
    }

    load();
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  async function handleRemove() {
    if (!window.confirm("Remove this video permanently?")) return;
    setBusy(true);
    try {
      await onRemove(video.videoId);
      navigate("/studio/library");
    } catch (err) {
      if (err.status === 401) onUnauthorized("Please sign in again.");
      else setError(err.message);
      setBusy(false);
    }
  }

  if (url && video) {
    return (
      <VideoPreview
        key={id}
        video={{ id, url }}
        error={error}
        leftAction={<Link to="/studio/library" className={styles.back}>← Inbox</Link>}
        rightActions={
          <>
            <a className="secondary" href={url} download={video.title + ".mp4"}>Download</a>
            <button className={styles.remove} onClick={handleRemove} disabled={busy}>Remove</button>
          </>
        }
      />
    );
  }

  return (
    <section className={styles.loading} data-player-page="" data-full-player="">
      <Link to="/studio/library" className={styles.back}>← Inbox</Link>
      {!error && <p>{loading || video ? "Loading video…" : "Video not found"}</p>}
      <ErrorBanner message={error} />
    </section>
  );
}

export default VideoPage;
