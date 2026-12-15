
import { useEffect, useState } from "react";
import PostCard from "./components/PostCard";
import "./App.css";

import avatar from "./assets/avatar.jpg";
import bia from "./assets/bia.jpg";

import anhBaiViet1 from "./assets/bai-viet-1.jpg";
import anhBaiViet2 from "./assets/bai-viet-2.jpg";
import anhBaiViet3 from "./assets/bai-viet-3.jpg";
import anhBaiViet4 from "./assets/bai-viet-4.jpg";
import anhBaiViet5 from "./assets/bai-viet-5.jpg";

const initialPosts = [
  {
    id: 1,
    author: "Nguyễn Đức Khánh Phong",
    time: "Vừa xong",
    content: "Chào mọi người! Đây là trang cá nhân của mình 👋",
    imageUrl: anhBaiViet1,
    likes: 12,
    comments: 3,
    liked: false,
  },
  {
    id: 2,
    author: "Nguyễn Đức Khánh Phong",
    time: "1 giờ trước",
    content: "Một ngày học tập chăm chỉ 📚",
    imageUrl: anhBaiViet2,
    likes: 8,
    comments: 2,
    liked: false,
  },
  {
    id: 3,
    author: "Nguyễn Đức Khánh Phong",
    time: "Hôm qua",
    content: "Âm nhạc giúp mình thư giãn sau giờ học 🎧",
    imageUrl: anhBaiViet3,
    likes: 20,
    comments: 5,
    liked: false,
  },
  {
    id: 4,
    author: "Nguyễn Đức Khánh Phong",
    time: "2 ngày trước",
    content: "Lưu giữ những khoảnh khắc đáng nhớ ❤️",
    imageUrl: anhBaiViet4,
    likes: 15,
    comments: 4,
    liked: false,
  },
  {
    id: 5,
    author: "Nguyễn Đức Khánh Phong",
    time: "3 ngày trước",
    content: "Hôm nay cố gắng hơn hôm qua một chút 💪",
    imageUrl: anhBaiViet5,
    likes: 25,
    comments: 6,
    liked: false,
  },
];

function NewsFeed({ posts, onLike }) {
  useEffect(() => {
    console.log("NewsFeed được mount");

    return () => {
      console.log("NewsFeed được unmount");
    };
  }, []);

  return (
    <div className="news-feed">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
        />
      ))}
    </div>
  );
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [activeTab, setActiveTab] = useState("Bài viết");

  useEffect(() => {
    document.title = "Letters Social Mini";
  }, []);

  const handleLike = (postId) => {
    setPosts((currentPosts) =>
      currentPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">P</span>
          <span>FongBook</span>
        </div>

        <div className="topbar-label">MY PERSONAL SPACE ✨</div>
      </header>

      <main className="container">
        <section className="profile">
          <div
            className="cover"
            style={{ backgroundImage: `url(${bia})` }}
          >

          </div>

          <div className="profile-info">
            <img
              src={avatar}
              alt="Ảnh đại diện Nguyễn Đức Khánh Phong"
              className="profile-avatar"
            />

            <div className="profile-details">
              <h1>Nguyễn Đức Khánh Phong</h1>
              <p>232 người bạn</p>
              <p className="bio">
                Sinh viên · Học tập, âm nhạc và những khoảnh khắc cuộc sống.
              </p>
            </div>
          </div>

          <nav className="profile-tabs">
            {["Bài viết", "Giới thiệu", "Bạn bè", "Ảnh"].map((tab) => (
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
              <div className="photo-grid">
                <div>🌊</div>
                <div>🌃</div>
                <div>🎸</div>
                <div>📚</div>
              </div>
            </section>
          </aside>

          <section className="feed-column">
            <div className="panel feed-heading">
              <div>
                <h2>{activeTab}</h2>
                <p>Những khoảnh khắc của mình</p>
              </div>

              <button
                className="toggle-btn"
                onClick={() => setShowFeed((visible) => !visible)}
              >
                {showFeed ? "Ẩn bài viết" : "Hiện bài viết"}
              </button>
            </div>

            {activeTab === "Bài viết" ? (
              showFeed ? (
                <NewsFeed posts={posts} onLike={handleLike} />
              ) : (
                <div className="empty-state">
                  News Feed đang được ẩn.
                </div>
              )
            ) : (
              <div className="empty-state">
                Nội dung mục {activeTab} sẽ được phát triển sau.
              </div>
            )}
          </section>
        </div>

        <footer>
          Nguyễn Đức Khánh Phong
        </footer>
      </main>
    </div>
  );
}

export default App;
