import { useState } from "react";
import { Link } from "react-router";
import ErrorBanner from "../components/ErrorBanner";
import GenerationProgress from "../components/video/GenerationProgress";
import VideoPreview from "../components/video/VideoPreview";
import styles from "./CreatePage.module.css";

function randomArtwork() {
  const hue = Math.floor(Math.random() * 360);

  return Array.from({ length: 3 }, (_, i) => ({
    background: `hsla(${(hue + i * 95) % 360}, 72%, 52%, 0.30)`,
    width: `${90 + Math.random() * 25}%`
  }));
}

function CreatePage({ user, draft, generating, saving, error, onGenerate, onSave, onReset, completedSteps }) {
  const [category, setCategory] = useState(() => localStorage.getItem("q4you-last-topic") || "");
  const [artwork, setArtwork] = useState(randomArtwork);
  const [formError, setFormError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!category.trim()) {
      setFormError("Enter a topic.");
      return;
    }
    setFormError("");
    localStorage.setItem("q4you-last-topic", category.trim());
    setArtwork(randomArtwork());
    onGenerate(category.trim());
  }

  function handleReset() {
    localStorage.removeItem("q4you-last-topic");
    setCategory("");
    setFormError("");
    onReset();
  }

  if (draft && !generating) {
    return (
      <VideoPreview
        key={draft.url}
        video={draft}
        allowDownload={Boolean(user)}
        error={error}
        leftAction={<button className="secondary" onClick={handleReset} disabled={saving}>Generate new video</button>}
        rightActions={
          <>
            {user ? (
              <a className="secondary" href={draft.url} download={draft.title + ".mp4"}>Download</a>
            ) : (
              <Link to="/login" state={{ from: "/studio" }} className="secondary" title="Log in to download">Download</Link>
            )}
            {draft.saved ? (
              <Link to="/studio/library" className="accent">Saved</Link>
            ) : user ? (
              <button className="accent" onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            ) : (
              <Link to="/login" state={{ from: "/studio" }} className="accent" title="Log in to save">Save</Link>
            )}
          </>
        }
      />
    );
  }

  return (
    <div className={styles.discover}>
      <section className={styles.setup}>
        <h1>Create a quiz<span>.</span></h1>
        <form autoComplete="off" className={styles.form} onSubmit={handleSubmit}>
          <label htmlFor="topic">Topic</label>
          <input id="topic" autoComplete="off" placeholder="What are you curious about?"
            value={category} maxLength={150} disabled={generating}
            onChange={event => {
              setCategory(event.target.value);
              setFormError("");
            }}
          />
          <button className="accent" disabled={generating}>
            {generating ? "Generating..." : "Generate video"}
          </button>
        </form>
        <ErrorBanner message={formError || error} />
      </section>

      <section className={styles.preview}>
        <div className={`${styles.player} ${generating ? styles.generating : ""}`}>
          <div className={styles.circles} aria-hidden="true">{artwork.map((style, i) => <i key={i} style={style} />)}</div>
          {generating ? (
            <GenerationProgress completedSteps={completedSteps} />
          ) : (
            <div className={styles.empty}>
              <div className={styles.videoIcon} aria-hidden="true" />
              <h2>Video preview</h2>
              <p>Your quiz will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CreatePage;
