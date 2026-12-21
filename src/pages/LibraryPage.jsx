import { useState } from "react";
import { Link } from "react-router";
import VideoCard from "../components/video/VideoCard";
import ErrorBanner from "../components/ErrorBanner";
import styles from "./LibraryPage.module.css";

function LibraryPage({ videos, loading, error, onRefresh }) {
  const [search, setSearch] = useState("");
  const filteredVideos = videos.filter(video =>
    video.title.toLowerCase().includes(search.toLowerCase()) ||
    video.topic.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <section className={styles.library}>
      <div className={styles.heading}>
        <div><p className="muted">{videos.length} saved {videos.length === 1 ? "video" : "videos"}</p></div>
        <input className={styles.search} type="search" aria-label="Search videos" placeholder="Search videos…" value={search}
          onChange={event => setSearch(event.target.value)} />
      </div>
      <ErrorBanner message={error} />
      {error && <button className="secondary" onClick={onRefresh}>Try again</button>}
      {loading ? <p role="status" className={styles.empty}>Loading your Inbox…</p> : filteredVideos.length > 0 ? (
        <div className={styles.grid}>
          {filteredVideos.map(video => <VideoCard key={video.videoId} video={video} />)}
        </div>
      ) : !error && (
        <div className={styles.empty}>
          <h2>{videos.length ? "No matching videos" : "Your Inbox is empty"}</h2>
          <p className="muted">{videos.length ? "Try another search." : "Create a quiz in Discover and save it here to watch later."}</p>
          {!videos.length && <Link to="/studio" className="primary">Discover</Link>}
        </div>
      )}
    </section>
  );
}

export default LibraryPage;
