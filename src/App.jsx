import { useEffect, useState } from "react";
import { Route, Routes, useLocation, useNavigate, Link } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import CreatePostPage from "./pages/CreatePostPage";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import HelpPage from "./pages/HelpPage";
import "./App.css";
import Messages from "./components/Messages";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { getPosts, sendPost, mergeApiPosts } from "./services/postService";



import anhBaiViet1 from "./assets/bai-viet-1.jpg";
import anhBaiViet2 from "./assets/bai-viet-2.jpg";
import anhBaiViet3 from "./assets/bai-viet-3.jpg";
import anhBaiViet4 from "./assets/bai-viet-4.jpg";
import anhBaiViet5 from "./assets/bai-viet-5.jpg";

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

function App() {
  const [theme, setTheme] = useLocalStorage("fongbook-theme", "dark");
  const [following, setFollowing] = useLocalStorage("fongbook-following", []);
  const [notifications, setNotifications] = useLocalStorage("fongbook-notifications", []);
  const [sortOrder, setSortOrder] = useState("newest");
  const [homeFeedVisible, setHomeFeedVisible] = useState(true);
  const [followingOnly, setFollowingOnly] = useState(false);
  const [status, setStatus] = useState("");
  // Buổi 9: tách vị trí đang chọn và vị trí đã gắn vào bản nháp.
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
  const navigate = useNavigate();
  const { pathname } = useLocation();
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
    document.title = `Letters Social Mini 5.0 - ${posts.length} bài viết`;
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

  function markNotificationsRead() {
    setNotifications(current => current.map(item => ({ ...item, read: true })));
  }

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
      navigate("/");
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
  const isSavedPage = pathname === "/saved";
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

  const formProps = {
    handleCreatePost, newTopic, setNewTopic, sending, newPostContent,
    setNewPostContent, setSendError, maxPostLength: MAX_POST_LENGTH, attachment, setAttachment,
    imageLoading, draftLocation, setDraftLocation, handleImageChange, sendError
  };
  const feedProps = {
    isSavedPage, showSidebar, setShowSidebar, hasDraft: Boolean(newPostContent || attachment || draftLocation),
    filteredPosts, basePosts, apiCount, localCount, loading, apiRequest, apiError, handleReloadApi,
    selectedTopic, setSelectedTopic, sourceFilter, setSourceFilter, mineOnly, setMineOnly,
    likedOnly, setLikedOnly, followingOnly, setFollowingOnly, searchText, setSearchText,
    homeFeedVisible, setHomeFeedVisible, sortOrder, setSortOrder, keyword, postActions,
    people, projects, following, toggleFollow
  };
  const profileProps = {
    userName: TEN_NGUOI_DUNG, following, people, bio, setBio, editingBio, setEditingBio,
    bioDraft, setBioDraft, activeTab, setActiveTab, ownPhotos, ownPosts, showFeed, setShowFeed,
    postActions, toggleFollow
  };

  return (
    <div className={`app theme-${theme}`}>
      <Header theme={theme} setTheme={setTheme} searchText={searchText}
        onSearch={value => {
          setSearchText(value);
          setHomeFeedVisible(true);
          if (pathname !== "/" && pathname !== "/saved") navigate("/");
        }}
        savedCount={posts.filter(post => post.saved).length} unreadCount={unreadCount}
        markNotificationsRead={markNotificationsRead} />
      {status && <div className="activity-toast" role="status">{status}<button aria-label="Đóng thông báo" onClick={() => setStatus("")}>×</button></div>}
      <Routes>
        <Route path="/" element={<HomePage {...feedProps} />} />
        <Route path="/create" element={<CreatePostPage formProps={formProps} />} />
        <Route path="/map" element={<MapPage selectedLocation={selectedLocation}
          setSelectedLocation={setSelectedLocation} sending={sending}
          onChooseLocation={location => { setDraftLocation(location); navigate("/create"); }} />} />
        <Route path="/profile" element={<ProfilePage {...profileProps} />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/saved" element={<HomePage {...feedProps} />} />
        <Route path="/messages" element={<main className="container"><Messages /></main>} />
        <Route path="/notifications" element={
          <main className="container notification-page">
            <section className="panel">
              <div className="page-heading"><h2>Thông báo hoạt động</h2>
                <div className="composer-tools">
                  {unreadCount > 0 && <button className="secondary-btn" onClick={markNotificationsRead}>Đánh dấu đã đọc</button>}
                  {notifications.length > 0 && <button className="secondary-btn" onClick={() => setNotifications([])}>Xóa tất cả</button>}
                </div>
              </div>
              <p className="muted">Các hoạt động của bạn trên FongBook được lưu trên thiết bị này.</p>
              {notifications.length === 0 ? <p className="empty-state">Chưa có thông báo.</p> :
                notifications.map(item => <div className="notification-row" key={item.id}><strong>{item.message}</strong><span>{item.time}</span></div>)}
            </section>
          </main>
        } />
        <Route path="*" element={<main className="container route-page"><section className="panel">
          <h1>Không tìm thấy trang</h1><p>Đường dẫn này không tồn tại.</p>
          <Link className="toggle-btn route-link" to="/">Về trang chủ</Link>
        </section></main>} />
      </Routes>
      <Footer feedback={feedback} setFeedback={setFeedback} feedbackSent={feedbackSent} setFeedbackSent={setFeedbackSent} />
    </div>
  );
}

export default App;
