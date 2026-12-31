import { Link } from "react-router-dom";
import NewsFeed from "../components/NewsFeed";
import avatar from "../assets/avatar.jpg";
import bia from "../assets/bia.jpg";

export default function ProfilePage({
  userName, following, people, bio, setBio, editingBio, setEditingBio, bioDraft,
  setBioDraft, activeTab, setActiveTab, ownPhotos, ownPosts, showFeed, setShowFeed,
  postActions, toggleFollow
}) {
  return (
    <main className="container">
          <div className="panel">
            <Link className="toggle-btn route-link" to="/">🏠 Về trang chủ</Link>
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
                <h1>{userName}</h1>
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

        </main>
  );
}
