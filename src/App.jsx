import { useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./context/AuthContext";
import * as api from "./api/apiFacade";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import StudioLayout from "./components/layout/StudioLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CreatePage from "./pages/CreatePage";
import LibraryPage from "./pages/LibraryPage";
import VideoPage from "./pages/VideoPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  const { user, sessionMessage, login, logout } = useAuth();
  const [videos, setVideos] = useState([]);
  const [draft, setDraft] = useState(null);
  const [generating, setGenerating] = useState(false);
  const generationRequest = useRef(0);
  const [progressId, setProgressId] = useState("");
  const [completedSteps, setCompletedSteps] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [libraryError, setLibraryError] = useState("");
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [reload, setReload] = useState(0);
  const draftUrl = draft?.url;

  useEffect(() => {
    return () => { if (draftUrl) URL.revokeObjectURL(draftUrl); };
  }, [draftUrl]);

  useEffect(() => {
    if (!user) return;
    const tokenData = api.getTokenData(user.token);
    if (!tokenData) return;
    const timer = setTimeout(() => {
      handleLogout("Your session expired. Please sign in again.");
    }, Math.max(0, tokenData.exp * 1000 - Date.now()));
    return () => clearTimeout(timer);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadVideos() {
      try {
        const data = await api.getSavedVideos();
        if (active) {
          setVideos(data);
          setLibraryError("");
        }
      } catch (err) {
        if (active) {
          if (err.status === 401) {
            handleLogout("Your session is no longer valid. Please sign in again.");
          } else {
            setLibraryError(err.message);
          }
        }
      } finally {
        if (active) setLoadingVideos(false);
      }
    }
    loadVideos();
    return () => { active = false; };
  }, [user, reload]);

  function handleLogin(response) {
    setLoadingVideos(true);
    login(response);
  }

  function handleLogout(message = "") {
    generationRequest.current += 1;
    setDraft(null);
    setVideos([]);
    setGenerating(false);
    setSaving(false);
    setError("");
    setLibraryError("");
    logout(message);
  }

  function handleApiError(err) {
    if (err.status === 401) {
      handleLogout("Your session is no longer valid. Please sign in again.");
    } else {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (!generating || !progressId) return;
    let active = true;

    async function checkProgress() {
      try {
        const data = await api.getGenerationProgress(progressId);
        if (active && typeof data.completed === "number") {
          setCompletedSteps(previous => Math.max(previous, data.completed));
        }
      } catch {
      return;
    }
    }

    checkProgress();
    const timer = setInterval(checkProgress, 750);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [generating, progressId]);

  function resetGeneration() {
    if (generating || saving) return;
    setDraft(null);
    setError("");
    setProgressId("");
    setCompletedSteps(0);
  }

  async function handleGenerate(category) {
    if (generating || saving) return;
    const requestId = ++generationRequest.current;
    const jobId = crypto.randomUUID();
    setProgressId(jobId);
    setCompletedSteps(0);
    const authenticated = Boolean(user);
    const requestToken = authenticated ? api.getToken() : null;
    setGenerating(true);
    setError("");
    setDraft(null);
    try {
      const result = await api.generateVideo(category, authenticated, jobId);
      if (requestId !== generationRequest.current ||
          (authenticated && api.getToken() !== requestToken)) return;
      setDraft({
        id: result.id, guestToken: result.guestToken, topic: category, title: category,
        url: URL.createObjectURL(result.blob), saved: false
      });
    } catch (err) {
      if (requestId === generationRequest.current &&
          (!authenticated || api.getToken() === requestToken)) handleApiError(err);
    } finally {
      if (requestId === generationRequest.current) setGenerating(false);
    }
  }

  async function handleSave() {
    if (!user || !draft || saving || draft.saved) return;
    if (!draft.id && !draft.guestToken) {
      setError("This guest preview can no longer be saved. Generate a new video.");
      return;
    }

    const requestToken = api.getToken();
    setSaving(true);
    setError("");
    try {
      const video = draft.id
        ? await api.saveVideo(draft.id)
        : await api.saveGuestVideo(draft.guestToken);
      if (api.getToken() !== requestToken) return;
      setVideos(previous => [video, ...previous.filter(item => item.videoId !== video.videoId)]);
      setDraft(previous => ({ ...previous, id: video.videoId, guestToken: null, saved: true }));
      setLibraryError("");
    } catch (err) {
      if (api.getToken() === requestToken) handleApiError(err);
    } finally {
      if (api.getToken() === requestToken) setSaving(false);
    }
  }

  async function renameVideo(id, title) {
    const token = api.getToken();
    const video = await api.updateVideo(id, title);
    if (api.getToken() !== token) return;
    setVideos(previous => previous.map(item => item.videoId === id ? video : item));
    setDraft(previous => previous?.id === id ? { ...previous, title } : previous);
  }

  async function removeVideo(id) {
    const token = api.getToken();
    await api.deleteVideo(id);
    if (api.getToken() !== token) return;
    setVideos(previous => previous.filter(video => video.videoId !== id));
    setDraft(previous => previous?.id === id ? null : previous);
  }

  function refreshVideos() {
    setLoadingVideos(true);
    setReload(previous => previous + 1);
  }

  return (
    <Routes>
      <Route element={<Layout user={user} onLogout={() => handleLogout()} />}>
        <Route index element={<Navigate to="/studio" replace />} />
        <Route path="login" element={<LoginPage user={user} onAuthenticated={handleLogin} message={sessionMessage} />} />
        <Route path="register" element={<RegisterPage user={user} onAuthenticated={handleLogin} />} />
        <Route path="studio" element={<StudioLayout />}>
          <Route index element={<CreatePage user={user} draft={draft} generating={generating} saving={saving} error={error} onGenerate={handleGenerate} onSave={handleSave} onReset={resetGeneration} completedSteps={completedSteps} />} />
          <Route element={<ProtectedRoute user={user} />}>
            <Route path="library" element={<LibraryPage videos={videos} loading={loadingVideos} error={libraryError} onRefresh={refreshVideos} />} />
            <Route path="library/:id" element={<VideoPage videos={videos} loading={loadingVideos} onRename={renameVideo} onRemove={removeVideo} onUnauthorized={handleLogout} />} />
          </Route>
        </Route>
        <Route path="discover" element={<Navigate to="/studio" replace />} />
        <Route path="inbox" element={<Navigate to="/studio/library" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
