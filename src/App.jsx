import { lazy, Suspense, useEffect, useState } from "react";
import PostCard from "./components/PostCard";
import "./App.css";
import Messages from "./components/Messages";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { getPosts, sendPost, mergeApiPosts } from "./services/postService";


import avatar from "./assets/avatar.jpg";
import bia from "./assets/bia.jpg";

import anhBaiViet1 from "./assets/bai-viet-1.jpg";
import anhBaiViet2 from "./assets/bai-viet-2.jpg";
import anhBaiViet3 from "./assets/bai-viet-3.jpg";
import anhBaiViet4 from "./assets/bai-viet-4.jpg";
import anhBaiViet5 from "./assets/bai-viet-5.jpg";

// Chỉ tải thư viện bản đồ khi người dùng mở Mapbox.
function MapLoadFailure() {
  return <p role="alert" className="map-warning">Không tải được thư viện Mapbox. Kiểm tra kết nối và tải lại trang để thử lại.</p>;
}
const MapView = lazy(() => import("./components/MapView").catch(() => ({ default: MapLoadFailure })));

const STORAGE_KEY = "fongbook-posts-v1";

const TEN_NGUOI_DUNG = "Nguyễn Đức Khánh Phong";
const DEFAULT_BIO = "Sinh viên · Học tập, âm nhạc và những khoảnh khắc cuộc sống.";
const MAX_POST_LENGTH = 1000;
const MAX_IMAGE_TOTAL = 1500000;
const isApiPost = post => String(post.id).startsWith("api-");

async function prepareImage(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.");
  }
  if (file.size > 8 * 1024 * 1024) throw new Error("Ảnh gốc tối đa 8 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Không đọc được ảnh.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", 0.75);
    if (image.length > 300000) throw new Error("Ảnh vẫn quá lớn, hãy chọn ảnh nhỏ hơn.");
    return image;
  } finally {
    bitmap.close();
  }
}

const initialPosts = [
  {
    id: 1,
    topic: "Chia sẻ",
    author: TEN_NGUOI_DUNG,
    time: "Vừa xong",
    content:
      "Chào mọi người! Đây là bài viết đầu tiên của mình trên Letters 👋",
    imageUrl: anhBaiViet1,
    likes: 12,
    comments: 3,
    liked: false,
  },
  {
    id: 2,
    topic: "Học tập",
    author: "Trần Minh Anh",
    time: "10 phút trước",
    content: "Một buổi sáng bình yên cùng cà phê và một cuốn sách ☕📚",
    imageUrl: anhBaiViet2,
    likes: 24,
    comments: 6,
    liked: false,
  },
  {
    id: 3,
    topic: "Chia sẻ",
    author: "Lê Hoàng Nam",
    time: "30 phút trước",
    content: "Đôi khi chỉ cần nghe một bản nhạc hay là đủ để thư giãn 🎧",
    imageUrl: anhBaiViet3,
    likes: 20,
    comments: 5,
    liked: false,
  },
  {
    id: 4,
    topic: "Chia sẻ",
    author: "Phạm Ngọc Hà",
    time: "1 giờ trước",
    content: "Lưu giữ những khoảnh khắc nhỏ bé nhưng đáng nhớ ❤️",
    imageUrl: anhBaiViet4,
    likes: 15,
    comments: 4,
    liked: false,
  },
  {
    id: 5,
    topic: "Công nghệ",
    author: "Võ Tuấn Kiệt",
    time: "2 giờ trước",
    content: "Hôm nay cố gắng hơn hôm qua một chút 💪",
    imageUrl: anhBaiViet5,
    likes: 25,
    comments: 6,
    liked: false,
  },
];

// Đọc dữ liệu đã lưu đúng một lần khi App khởi tạo.
function loadPosts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const data = JSON.parse(saved);
      if (Array.isArray(data)) {
        // Lấy lại đường dẫn ảnh từ import hiện tại, tránh lỗi ảnh sau khi build.
        return data.map(post => ({
          ...post,
          imageUrl: post.attachment || initialPosts.find(item => item.id === (post.repostOf ?? post.id))?.imageUrl || null,
          commentList: post.commentList ?? [],
        }));
      }
    }
  } catch (error) {
    console.warn("Không đọc được dữ liệu đã lưu:", error);
  }
  return initialPosts;
}

// Cho phép tìm kiếm cả tiếng Việt có dấu và không dấu.
function normalizeText(text) {
  return text.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
}

function NewsFeed({ posts, onLike, onDelete, onEdit, onComment, onEditComment, onDeleteComment, onSave, onRepost, onShare, emptyMessage }) {
  useEffect(() => {
    console.log("NewsFeed được mount");

    return () => {
      console.log("NewsFeed được unmount");
    };
  }, []);

  if (posts.length === 0) {
    return <p className="empty-feed">{emptyMessage || "Chưa có bài viết nào. Hãy đăng bài đầu tiên!"}</p>;
  }

  return (
    <div className="news-feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onDelete={onDelete}
          onEdit={onEdit}
          onComment={onComment}
          onEditComment={onEditComment}
          onDeleteComment={onDeleteComment}
          onSave={onSave}
          onRepost={onRepost}
          onShare={onShare}
        />
      ))}
    </div>
  );
}

function App() {
  const [theme, setTheme] = useLocalStorage("fongbook-theme", "dark");
  const [following, setFollowing] = useLocalStorage("fongbook-following", []);
  const [notifications, setNotifications] = useLocalStorage("fongbook-notifications", []);
  const [sortOrder, setSortOrder] = useState("newest");
  const [homeFeedVisible, setHomeFeedVisible] = useState(true);
  const [followingOnly, setFollowingOnly] = useState(false);
  const [status, setStatus] = useState("");
  const [showForm, setShowForm] = useState(false);
  // Buổi 9: tách vị trí đang chọn và vị trí đã gắn vào bản nháp.
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [draftLocation, setDraftLocation] = useLocalStorage("fongbook-draft-location", null);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [newTopic, setNewTopic] = useLocalStorage("fongbook-draft-topic", "Chia sẻ");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [mineOnly, setMineOnly] = useState(false);
  const [bio, setBio] = useLocalStorage("fongbook-profile-bio", DEFAULT_BIO);
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [posts, setPosts] = useState(loadPosts);
  const [searchText, setSearchText] = useState("");
  const [newPostContent, setNewPostContent] = useLocalStorage("fongbook-draft-content", "");
  const [attachment, setAttachment] = useLocalStorage("fongbook-draft-image", "");
  const [imageLoading, setImageLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState("home");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showFeed, setShowFeed] = useState(true);
  const [activeTab, setActiveTab] = useState("Bài viết");

  // Buổi 8: GET khi mở trang hoặc nhấn tải lại; POST khi submit Form.
  const [loading, setLoading] = useState(true);
  const [apiRequest, setApiRequest] = useState(0);
  const [apiError, setApiError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadApiPosts() {
      try {
        const apiPosts = await getPosts(controller.signal);
        if (!controller.signal.aborted) {
          setPosts(current => mergeApiPosts(current, apiPosts));
        }
      } catch (error) {
        if (!controller.signal.aborted && error.name !== "AbortError") {
          setApiError(error.message || "Không kết nối được API");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadApiPosts();
    return () => controller.abort();
  }, [apiRequest]);

  function handleReloadApi() {
    if (loading) return;
    setLoading(true);
    setApiError("");
    setApiRequest(current => current + 1);
  }

  useEffect(() => {
    document.title = `Letters Social Mini 4.1 - ${posts.length} bài viết`;
  }, [posts.length]);

  // Mỗi khi bài viết, Like hoặc bình luận thay đổi, lưu vào trình duyệt.
  useEffect(() => {
    try {
      const data = posts.map(post => ({ ...post, imageUrl: undefined }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn("Không lưu được dữ liệu:", error);
    }
  }, [posts]);

  const notify = (message) => {
    const entry = { id: Date.now() + "-" + Math.random(), message, time: new Date().toLocaleString("vi-VN"), read: false };
    setNotifications(current => [entry, ...current].slice(0, 100));
    setStatus(message);
  };

  const navigate = (page) => {
    setCurrentPage(page);
    setStatus("");
    if (page === "home" || page === "saved") {
      setSelectedTopic("Tất cả");
      setSourceFilter("all");
      setMineOnly(false);
      setLikedOnly(false);
      setFollowingOnly(false);
      setSearchText("");
      setHomeFeedVisible(true);
    }
    if (page === "notifications") {
      setNotifications(current => current.map(item => ({ ...item, read: true })));
    }
  };

  const toggleFollow = (name) => {
    const exists = following.includes(name);
    setFollowing(current => exists ? current.filter(item => item !== name) : [...current, name]);
    notify(exists ? "Đã bỏ theo dõi " + name : "Đã theo dõi " + name);
  };

  const handleSave = (id) => {
    const post = posts.find(item => item.id === id);
    if (!post) return;
    setPosts(current => current.map(item => item.id === id ? { ...item, saved: !item.saved } : item));
    notify(post.saved ? "Đã bỏ lưu bài viết." : "Đã lưu bài viết của " + post.author);
  };

  const handleRepost = (id) => {
    const post = posts.find(item => item.id === id);
    if (!post) return;
    if (post.attachment && imageTotal + post.attachment.length > MAX_IMAGE_TOTAL) {
      setStatus("Bộ nhớ ảnh cục bộ đã đầy. Hãy xóa một số bài có ảnh.");
      return;
    }
    const repost = {
      id: Date.now() + Math.random(), author: TEN_NGUOI_DUNG, time: "Vừa xong",
      topic: post.topic, content: post.content, imageUrl: post.imageUrl, attachment: post.attachment, location: post.location,
      repostOf: post.repostOf ?? post.id, originalAuthor: post.originalAuthor ?? post.author,
      likes: 0, liked: false, comments: 0, commentList: [], saved: false, reposts: 0, shares: 0,
    };
    setPosts(current => [repost, ...current.map(item => item.id === id ? { ...item, reposts: (item.reposts ?? 0) + 1 } : item)]);
    notify("Đã đăng lại bài viết vào bảng tin của bạn.");
  };

  const handleShare = async (id) => {
    const post = posts.find(item => item.id === id);
    if (!post) return;
    const content = post.author + ": " + post.content;
    try {
      await navigator.clipboard.writeText(content);
      setPosts(current => current.map(item => item.id === id ? { ...item, shares: (item.shares ?? 0) + 1 } : item));
      notify("Đã sao chép nội dung bài viết để chia sẻ.");
    } catch {
      prompt("Sao chép nội dung để chia sẻ:", content);
    }
  };

  const handleComment = (postId, content) => {
    const text = content.trim();
    if (!text) return;

    const newComment = { id: Date.now() + "-" + Math.random(), content: text };
    setPosts(currentPosts =>
      currentPosts.map(post =>
        post.id === postId
          ? {
              ...post,
              comments: post.comments + 1,
              commentList: [...(post.commentList ?? []), newComment],
            }
          : post
      )
    );
    notify("Đã gửi bình luận.");
  };

  function handleEditComment(postId, commentId, text) {
    const content = text.trim();
    if (!content || content.length > 500) return;
    setPosts(current => current.map(post => post.id === postId
      ? { ...post, commentList: (post.commentList ?? []).map(comment => comment.id === commentId
        ? { ...comment, content, edited: true } : comment) } : post));
  }

  function handleDeleteComment(postId, commentId) {
    if (!confirm("Xóa bình luận này?")) return;
    setPosts(current => current.map(post => {
      if (post.id !== postId || !(post.commentList ?? []).some(comment => comment.id === commentId)) return post;
      return { ...post, comments: Math.max(0, post.comments - 1),
        commentList: post.commentList.filter(comment => comment.id !== commentId) };
    }));
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImageLoading(true);
    setSendError("");
    try {
      const image = await prepareImage(file);
      if (imageTotal + image.length > MAX_IMAGE_TOTAL) {
        throw new Error("Bộ nhớ ảnh cục bộ đã đầy. Hãy xóa một số bài có ảnh.");
      }
      setAttachment(image);
    } catch (error) {
      setSendError(error.message || "Không thể xử lý ảnh.");
    } finally {
      setImageLoading(false);
    }
  }

  const handleLike = (postId) => {
    const post = posts.find(item => item.id === postId);
    if (!post) return;
    if (!post.liked) notify("Đã thích bài viết của " + post.author);
    setPosts((currentPosts) =>
      currentPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post,
      ),
    );
  };
  const handleCreatePost = async (event) => {
    event.preventDefault();
    if (sending || imageLoading) return;
    if (!newPostContent.trim()) {
      setSendError("Bạn hãy nhập nội dung bài viết!");
      return;
    }

    if (newPostContent.trim().length > MAX_POST_LENGTH) {
      setSendError("Nội dung tối đa 1000 ký tự.");
      return;
    }
    if (attachment && imageTotal + attachment.length > MAX_IMAGE_TOTAL) {
      setSendError("Bộ nhớ ảnh cục bộ đã đầy. Hãy xóa một số bài có ảnh.");
      return;
    }

    const newPost = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      author: TEN_NGUOI_DUNG,
      time: "Vừa xong",
      content: newPostContent.trim(),
      topic: newTopic,
      imageUrl: attachment || null,
      attachment: attachment || undefined,
      location: draftLocation || undefined,
      likes: 0,
      comments: 0,
      commentList: [],
      liked: false,
    };

    try {
      setSending(true);
      setSendError("");
      await sendPost(newPost);

      // JSONPlaceholder chỉ mô phỏng POST; lưu bản sao trên trình duyệt.
      setPosts(currentPosts => [newPost, ...currentPosts]);
      setNewPostContent("");
      setAttachment("");
      setDraftLocation(null);
      setNewTopic("Chia sẻ");
      setShowForm(false);
      setSelectedTopic("Tất cả");
      setSourceFilter("all");
      setMineOnly(false);
      setLikedOnly(false);
      setSearchText("");
      setFollowingOnly(false);
      setHomeFeedVisible(true);
      setSortOrder("newest");
      notify("Đã gửi bài viết qua API và lưu trên thiết bị.");
    } catch (error) {
      // Không reset nội dung khi POST thất bại.
      setSendError(`Gửi bài viết thất bại: ${error.message || "Lỗi kết nối"}. Hãy thử lại.`);
    } finally {
      setSending(false);
    }
  };
  const handleDeletePost = (postId) => {
    if (!confirm("Bạn có chắc muốn xóa bài viết này không?")) return;

    setPosts((currentPosts) =>
      currentPosts.filter((post) => post.id !== postId),
    );
  };
  const handleEditPost = (postId) => {
    const post = posts.find((item) => item.id === postId);
    if (!post) return;

    const newContent = prompt("Nhập nội dung mới:", post.content);

    if (newContent === null || !newContent.trim()) return;
    if (newContent.trim().length > MAX_POST_LENGTH) {
      setStatus("Nội dung tối đa 1000 ký tự.");
      return;
    }

    setPosts((currentPosts) =>
      currentPosts.map((item) =>
        item.id === postId ? { ...item, content: newContent.trim() } : item,
      ),
    );
  };
  const keyword = normalizeText(searchText);
  const isSavedPage = currentPage === "saved";
  const basePosts = isSavedPage ? posts.filter(post => post.saved) : posts;
  const filteredPosts = basePosts.filter(post =>
    (selectedTopic === "Tất cả" || post.topic === selectedTopic)
    && (sourceFilter === "all" || (sourceFilter === "api" ? isApiPost(post) : !isApiPost(post)))
    && (!mineOnly || post.author === TEN_NGUOI_DUNG)
    && (!likedOnly || post.liked)
    && (!followingOnly || following.includes(post.author))
    && normalizeText(post.author + " " + post.content + " " + post.topic).includes(keyword)
  );
  // Không sắp xếp trực tiếp mảng state; filter đã tạo một mảng mới.
  if (sortOrder === "oldest") filteredPosts.reverse();
  if (sortOrder === "popular") filteredPosts.sort((a, b) => b.likes - a.likes);
  if (sortOrder === "comments") filteredPosts.sort((a, b) => b.comments - a.comments);

  const imageTotal = posts.reduce((total, post) => total + (post.attachment?.length ?? 0), 0);
  const ownPosts = posts.filter(post => post.author === TEN_NGUOI_DUNG);
  const ownPhotos = ownPosts.filter(post => post.imageUrl);
  const apiCount = posts.filter(isApiPost).length;
  const localCount = posts.length - apiCount;
  const unreadCount = notifications.filter(item => !item.read).length;
  const postActions = { onLike: handleLike, onDelete: handleDeletePost, onEdit: handleEditPost,
    onComment: handleComment, onEditComment: handleEditComment, onDeleteComment: handleDeleteComment, onSave: handleSave, onRepost: handleRepost, onShare: handleShare };
  const people = ["Trần Minh Anh", "Lê Hoàng Nam", "Phạm Ngọc Hà", "Võ Tuấn Kiệt"];
  const projects = ["React Việt Nam", "GitHub", "Vite JS"];

  return (
    <div className={`app theme-${theme}`}>
      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigate("home")}>
          <span className="brand-icon">P</span><span>FongBook</span>
        </button>
        <input type="search" className="top-search" aria-label="Tìm kiếm bài viết"
          placeholder="Tìm kiếm bài viết..." value={searchText}
          onChange={e => { setSearchText(e.target.value); if (currentPage !== "home" && currentPage !== "saved") setCurrentPage("home"); setHomeFeedVisible(true); }} />
        <nav className="top-nav" aria-label="Điều hướng chính">
          <button className={currentPage === "home" ? "active" : ""} onClick={() => navigate("home")}>⌂ Trang chủ</button>
          <button className={currentPage === "saved" ? "active" : ""} onClick={() => navigate("saved")}>☆ Đã lưu ({posts.filter(post => post.saved).length})</button>
          <button className={currentPage === "notifications" ? "active" : ""} onClick={() => navigate("notifications")}>♧ Thông báo {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}</button>
        </nav>
        <div className="account-actions">
          <button className="nav-icon" aria-label="Đổi giao diện sáng tối" title="Đổi giao diện sáng tối" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☀" : "☾"}</button>
          <button className="account-button" onClick={() => navigate("profile")}><img src={avatar} alt="" /> <span>Phong</span></button>
        </div>
      </header>
      {status && <div className="activity-toast" role="status">{status}<button aria-label="Đóng thông báo" onClick={() => setStatus("")}>×</button></div>}
      {currentPage === "messages" ? <div className="container"><Messages /></div> : currentPage === "notifications" ? (
        <main className="container notification-page">
          <section className="panel">
            <div className="feed-heading"><h2>Thông báo hoạt động</h2>
              {notifications.length > 0 && <button className="secondary-btn" onClick={() => setNotifications([])}>Xóa tất cả</button>}
            </div>
            <p className="muted">Các hoạt động của bạn trên FongBook được lưu trên thiết bị này.</p>
            {notifications.length === 0 ? <p className="empty-state">Chưa có thông báo.</p> :
              notifications.map(item => <div className="notification-row" key={item.id}><strong>{item.message}</strong><span>{item.time}</span></div>)}
          </section>
        </main>
      ) : currentPage === "home" || isSavedPage ? (
        <main className="container social-container">
          <div className={`social-layout ${showSidebar ? "" : "sidebar-hidden"}`}>
            <aside className="sidebar social-sidebar">
              <button className="secondary-btn" onClick={() => setShowSidebar(v => !v)}>{showSidebar ? "◀ Ẩn thanh bên" : "☰ Hiện thanh bên"}</button>
              {showSidebar && <section className="panel menu-panel">
                <h2>FongBook</h2>
                <button className={currentPage === "home" ? "active" : ""} onClick={() => navigate("home")}>⌂ Dành cho bạn</button>
                <button onClick={() => { navigate("home"); setShowForm(true); }}>＋ Bài viết mới</button>
                <button className={isSavedPage ? "active" : ""} onClick={() => navigate("saved")}>☆ Bài viết đã lưu</button>
                <button onClick={() => navigate("profile")}>◉ Trang cá nhân</button>
                <button onClick={() => navigate("messages")}>✉ Tin nhắn</button>
              </section>}
            </aside>
    <section className="feed-column">

              {!isSavedPage && <div className="panel">
                <h2>Bạn đang nghĩ gì? ✨</h2>
                <div className="map-toolbar">
                  <button type="button" className="toggle-btn" disabled={sending} onClick={() => setShowForm(v => !v)}>
                    {showForm ? "Đóng biểu mẫu" : newPostContent || attachment || draftLocation ? "Tiếp tục bản nháp" : "Tạo bài viết"}
                  </button>
                  <button type="button" className="secondary-btn" aria-expanded={showMap}
                    onClick={() => setShowMap(v => !v)}>
                    {showMap ? "Ẩn bản đồ" : "📍 Hiện bản đồ"}
                  </button>
                </div>
                {showMap && (
                  <section className="map-panel">
                    <h2>Bản đồ cộng đồng FongBook</h2>
                    <Suspense fallback={<p role="status">Đang tải thư viện Mapbox...</p>}>
                      <MapView initialLocation={selectedLocation} onLocationChange={setSelectedLocation} />
                    </Suspense>
                    <div className="map-selection">
                      {selectedLocation ? (
                        <div>
                          <strong>Vị trí đã chọn</strong>
                          <p>Vĩ độ: {selectedLocation.lat.toFixed(5)} · Kinh độ: {selectedLocation.lng.toFixed(5)}</p>
                        </div>
                      ) : <p>Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.</p>}
                      <button type="button" className="toggle-btn" disabled={!selectedLocation || sending}
                        onClick={() => { setDraftLocation({ ...selectedLocation }); setShowForm(true); }}>
                        Sử dụng vị trí này cho bài đăng
                      </button>
                    </div>
                  </section>
                )}
                {showForm && <form className="create-fields" onSubmit={handleCreatePost}>
                <label htmlFor="new-topic">Chủ đề bài viết: </label>
                <select id="new-topic" value={newTopic} disabled={sending} onChange={e => setNewTopic(e.target.value)}>
                  <option>Học tập</option><option>Công nghệ</option><option>Chia sẻ</option>
                </select>
                <textarea
                  aria-label="Nội dung bài viết"
                  maxLength={MAX_POST_LENGTH}
                  value={newPostContent}
                  disabled={sending}
                  onChange={(e) => { setNewPostContent(e.target.value); setSendError(""); }}
                  placeholder="Chia sẻ điều gì đó với mọi người..."
                  style={{
                    width: "100%",
                    minHeight: "90px",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "1px solid #ddd",
                    resize: "vertical",
                    boxSizing: "border-box",
                    font: "inherit",
                  }}
                />
                <div className="draft-meta">
                  <span>{newPostContent || attachment || draftLocation ? "Bản nháp tự lưu trên thiết bị" : "Tối đa 1000 ký tự"}</span>
                  <span>{newPostContent.length}/{MAX_POST_LENGTH}</span>
                </div>
                {attachment && <div className="attachment-preview">
                  <img src={attachment} alt="Ảnh đính kèm xem trước" />
                  <button type="button" className="secondary-btn" disabled={sending || imageLoading} onClick={() => setAttachment("")}>Bỏ ảnh</button>
                </div>}
                {draftLocation && <div className="post-location">
                  <div><strong>📍 Vị trí đính kèm</strong><p>{draftLocation.lat.toFixed(5)}, {draftLocation.lng.toFixed(5)}</p></div>
                  <button type="button" className="secondary-btn" disabled={sending} onClick={() => setDraftLocation(null)}>Bỏ vị trí</button>
                </div>}
                <div className="composer-tools">
                  <label className="attachment-picker">＋ Thêm ảnh
                    <input type="file" accept="image/jpeg,image/png,image/webp" disabled={sending || imageLoading}
                      aria-label="Thêm ảnh bài viết" onChange={handleImageChange} />
                  </label>
                  {(newPostContent || attachment || draftLocation) && <button type="button" className="secondary-btn" disabled={sending || imageLoading} onClick={() => {
                    if (confirm("Xóa bản nháp này?")) {
                      setNewPostContent(""); setAttachment(""); setDraftLocation(null); setNewTopic("Chia sẻ"); setSendError("");
                    }
                  }}>Xóa bản nháp</button>}
                </div>
                {imageLoading && <p role="status">Đang xử lý ảnh...</p>}
                {attachment && <p className="muted">Ảnh chỉ lưu trên thiết bị, không gửi lên JSONPlaceholder.</p>}
                {sending && <p role="status">Đang gửi bài viết...</p>}
                {sendError && <p role="alert">{sendError}</p>}
                <button
                  type="submit"
                  className="toggle-btn"
                  style={{ marginTop: "10px" }}
                  disabled={sending || imageLoading}
                >
                  {sending ? "Đang gửi..." : "Đăng bài"}
                </button>
                </form>}
              </div>}

              <div className="panel feed-heading">
                <div>
                  <h2>{isSavedPage ? "Bài viết đã lưu" : "Bảng tin"}</h2>
                  <p>{filteredPosts.length} bài viết</p>
                </div>
              </div>

              {!isSavedPage && <section className="panel" aria-label="Kết nối REST API">
                <div className="feed-heading">
                  <div>
                    <h2>REST API</h2>
                    <p>{apiCount} bài từ API · {localCount} bài cục bộ</p>
                  </div>
                  <button type="button" className="secondary-btn" disabled={loading} onClick={handleReloadApi}>
                    {loading && apiRequest > 0 ? "Đang tải lại..." : "↻ Tải lại từ API"}
                  </button>
                </div>
                {loading && <p role="status">{apiRequest === 0 ? "Đang tải bài viết từ API..." : "Đang tải lại bài viết từ API..."}</p>}
                {apiError && <p role="alert">Không tải được bài viết từ API: {apiError}. Đang dùng dữ liệu mẫu và dữ liệu đã lưu.</p>}
                {!loading && !apiError && <p role="status">Đã tải bài viết từ JSONPlaceholder.</p>}
              </section>}

              <div className="panel feed-filters">
                <label htmlFor="topic-filter">Chủ đề: </label>
                <select id="topic-filter" value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)}>
                  <option>Tất cả</option><option>Học tập</option><option>Công nghệ</option><option>Chia sẻ</option>
                </select>
                
                <label className="follow-filter"><input type="checkbox" checked={mineOnly} onChange={e => setMineOnly(e.target.checked)} /> Bài của tôi</label>
                <label><input type="checkbox" checked={likedOnly} onChange={e => setLikedOnly(e.target.checked)} /> Chỉ xem bài đã thích</label>
                <label className="follow-filter"><input type="checkbox" checked={followingOnly} onChange={e => setFollowingOnly(e.target.checked)} /> Đang theo dõi</label>
                <p>Đang hiển thị {filteredPosts.length}/{basePosts.length} bài viết</p>
                {(selectedTopic !== "Tất cả" || sourceFilter !== "all" || mineOnly || likedOnly || followingOnly || searchText !== "") && (
                  <button className="toggle-btn" onClick={() => { setSelectedTopic("Tất cả"); setSourceFilter("all"); setMineOnly(false); setLikedOnly(false); setFollowingOnly(false); setSearchText(""); }}>Xóa bộ lọc</button>
                )}
              </div>
              <div className="feed-toolbar">
                <button className="secondary-btn" onClick={() => setHomeFeedVisible(v => !v)}>{homeFeedVisible ? "Ẩn bảng tin" : "Hiện bảng tin"}</button>
                <label>Sắp xếp: <select value={sortOrder} onChange={e => setSortOrder(e.target.value)}>
                  <option value="newest">Mới nhất</option><option value="oldest">Cũ nhất</option>
                  <option value="popular">Nhiều Like nhất</option><option value="comments">Nhiều bình luận nhất</option>
                </select></label>
              </div>
              {homeFeedVisible ? <NewsFeed posts={filteredPosts}
                emptyMessage={keyword || selectedTopic !== "Tất cả" || sourceFilter !== "all" || mineOnly || likedOnly || followingOnly ? "Không tìm thấy bài viết phù hợp." : isSavedPage ? "Bạn chưa lưu bài viết nào." : undefined}
                {...postActions} /> : <div className="empty-state">Bảng tin đang được ẩn.</div>}
            </section>
            <aside className="suggestions">
              <section className="panel"><h2>Gợi ý kết nối</h2>
                {people.map(name => <div className="suggestion-row" key={name}>
                  <span className="suggestion-avatar">{name.split(" ").slice(-2).map(part => part[0]).join("")}</span>
                  <div><strong>{name}</strong><small>{following.includes(name) ? "Đang theo dõi" : "Thành viên FongBook"}</small></div>
                  <button className={following.includes(name) ? "follow-button following" : "follow-button"} onClick={() => toggleFollow(name)} aria-label={(following.includes(name) ? "Bỏ theo dõi " : "Theo dõi ") + name}>{following.includes(name) ? "✓" : "+"}</button>
                </div>)}
              </section>
              <section className="panel"><h2>Trang & dự án nổi bật</h2>
                {projects.map(name => <div className="suggestion-row" key={name}>
                  <span className="suggestion-avatar project-avatar">{name[0]}</span>
                  <div><strong>{name}</strong><small>{following.includes(name) ? "Đang theo dõi" : "Cộng đồng công nghệ"}</small></div>
                  <button className={following.includes(name) ? "follow-button following" : "follow-button"} onClick={() => toggleFollow(name)} aria-label={(following.includes(name) ? "Bỏ theo dõi " : "Theo dõi ") + name}>{following.includes(name) ? "✓" : "+"}</button>
                </div>)}
              </section>
            </aside>
          </div>

          <footer>
            Letters Social Mini 4.1 · Một không gian dành riêng cho bạn
            <form className="feedback-form" onSubmit={e => { e.preventDefault(); if (!feedback.trim()) return; setFeedback(""); setFeedbackSent(true); }}>
              <label htmlFor="feedback">Góp ý: </label>
              <input id="feedback" value={feedback} onChange={e => { setFeedback(e.target.value); setFeedbackSent(false); }} required placeholder="Nhập góp ý..." />
              <button className="toggle-btn" type="submit">Gửi góp ý</button>
              {feedbackSent && <p role="status">Cảm ơn bạn đã góp ý! (Bản demo)</p>}
            </form>
          </footer>
        </main>
      ) : (
        <main className="container">
          <div className="panel">
            <button
              className="toggle-btn"
              onClick={() => navigate("home")}
            >
              🏠 Về trang chủ
            </button>
          </div>

          <section className="profile">
            <div className="cover" style={{ backgroundImage: `url(${bia})` }} />

            <div className="profile-info">
              <img
                src={avatar}
                alt="Ảnh đại diện Nguyễn Đức Khánh Phong"
                className="profile-avatar"
              />

              <div className="profile-details">
                <h1>{TEN_NGUOI_DUNG}</h1>
                <p>Đang theo dõi {following.filter(name => people.includes(name)).length} người</p>
                <p className="bio">
                  {bio}
                </p>
              </div>
            </div>

            <nav className="profile-tabs">
              {["Bài viết", "Giới thiệu", "Đang theo dõi", "Ảnh"].map((tab) => (
                <button
                  key={tab}
                  className={activeTab === tab ? "active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </section>

          <div className="content-layout">
            <aside className="sidebar">
              <section className="panel">
                <h2>Giới thiệu</h2>
                <p>👨‍🎓 Sinh viên</p>
                <p>🎵 Yêu thích âm nhạc</p>
                <p>📍 Việt Nam</p>
              </section>

              <section className="panel">
                <h2>Ảnh nổi bật</h2>
                {ownPhotos.length ? <div className="photo-grid profile-photos">
                  {ownPhotos.slice(0, 4).map(post => <img key={post.id} src={post.imageUrl} alt="Ảnh bài viết" />)}
                </div> : <p className="muted">Chưa có ảnh bài viết.</p>}
              </section>
            </aside>

            <section className="feed-column">
              <div className="panel feed-heading">
                <div>
                  <h2>{activeTab}</h2>
                  <p>{ownPosts.length} bài viết · {ownPosts.reduce((sum, post) => sum + post.likes, 0)} lượt thích</p>
                </div>

                {activeTab === "Bài viết" && (
                  <button
                    className="toggle-btn"
                    onClick={() => setShowFeed((visible) => !visible)}
                  >
                    {showFeed ? "Ẩn bài viết" : "Hiện bài viết"}
                  </button>
                )}
              </div>

              {activeTab === "Bài viết" ? (
                showFeed ? (
                  <NewsFeed
                    posts={ownPosts}
                    {...postActions}
                  />
                ) : (
                  <div className="empty-state">Bài viết đang được ẩn.</div>
                )
              ) : activeTab === "Giới thiệu" ? (
                <section className="panel">
                  <h2>Tiểu sử</h2>
                  {editingBio ? <form className="bio-form" onSubmit={e => {
                    e.preventDefault();
                    if (!bioDraft.trim()) return;
                    setBio(bioDraft.trim()); setEditingBio(false);
                  }}>
                    <textarea aria-label="Tiểu sử" maxLength={200} value={bioDraft} onChange={e => setBioDraft(e.target.value)} required />
                    <div className="draft-meta"><span>Tối đa 200 ký tự</span><span>{bioDraft.length}/200</span></div>
                    <div className="composer-tools"><button type="submit" className="toggle-btn">Lưu tiểu sử</button>
                      <button type="button" className="secondary-btn" onClick={() => setEditingBio(false)}>Hủy</button></div>
                  </form> : <><p>{bio}</p><button className="secondary-btn" onClick={() => { setBioDraft(bio); setEditingBio(true); }}>Chỉnh sửa tiểu sử</button></>}
                  <div className="profile-stats">
                    <div><strong>{ownPosts.length}</strong><span>Bài viết</span></div>
                    <div><strong>{ownPosts.reduce((sum, post) => sum + post.likes, 0)}</strong><span>Lượt thích</span></div>
                    <div><strong>{following.length}</strong><span>Đang theo dõi</span></div>
                  </div>
                </section>
              ) : activeTab === "Đang theo dõi" ? (
                <section className="panel">
                  {following.length === 0 ? <p className="muted">Bạn chưa theo dõi người hoặc trang nào.</p> :
                    following.map(name => <div className="suggestion-row" key={name}>
                      <span className="suggestion-avatar">{name.charAt(0)}</span>
                      <div><strong>{name}</strong><small>{people.includes(name) ? "Thành viên" : "Trang / dự án"}</small></div>
                      <button className="secondary-btn" onClick={() => toggleFollow(name)}>Bỏ theo dõi</button>
                    </div>)}
                </section>
              ) : (
                <section className="panel">
                  {ownPhotos.length ? <div className="photo-grid profile-photos">
                    {ownPhotos.map(post => <img key={post.id} src={post.imageUrl} alt="Ảnh bài viết cá nhân" loading="lazy" />)}
                  </div> : <p className="muted">Chưa có ảnh. Hãy đăng bài kèm ảnh để tạo bộ sưu tập.</p>}
                </section>
              )}
            </section>
          </div>

          <footer>{TEN_NGUOI_DUNG}</footer>
        </main>
      )}
    </div>
  );
}

export default App;
