import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getVideo } from "../../api/apiFacade";
import styles from "./VideoCard.module.css";

function VideoCard({ video }) {
  const { videoId, title, topic, createdAt } = video;
  const [thumbnailUrl, setThumbnailUrl] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    async function loadThumbnail() {
      try {
        const blob = await getVideo(videoId);

        if (active) {
          objectUrl = URL.createObjectURL(blob);
          setThumbnailUrl(objectUrl);
        }
      } catch {
      return;
    }
    }

    loadThumbnail();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [videoId]);

  function selectFrame(event) {
    const player = event.currentTarget;

    if (player.duration > 0) {
      player.currentTime = Math.min(1, player.duration / 2);
    }
  }

  return (
    <Link to={"/studio/library/" + videoId} className={styles.card}>
      <div className={styles.thumbnail} aria-hidden="true">
        {thumbnailUrl && (
          <video
            src={thumbnailUrl}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={selectFrame}
            onError={() => setThumbnailUrl("")}
          />
        )}
        <span />
      </div>

      <div className={styles.info}>
        <h3>{title}</h3>
        <p>
          {title !== topic ? topic + " · " : ""}
          {new Date(createdAt).toLocaleDateString()}
        </p>
      </div>
    </Link>
  );
}

export default VideoCard;
