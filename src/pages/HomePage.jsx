import { Link, NavLink } from "react-router-dom";
import NewsFeed from "../components/NewsFeed";

export default function HomePage({
  isSavedPage, showSidebar, setShowSidebar, hasDraft, filteredPosts, basePosts,
  apiCount, localCount, loading, apiRequest, apiError, handleReloadApi,
  selectedTopic, setSelectedTopic, sourceFilter, setSourceFilter, mineOnly, setMineOnly,
  likedOnly, setLikedOnly, followingOnly, setFollowingOnly, searchText, setSearchText,
  homeFeedVisible, setHomeFeedVisible, sortOrder, setSortOrder, keyword, postActions,
  people, projects, following, toggleFollow
}) {
  return (
    <main className="container social-container">
          <div className={`social-layout ${showSidebar ? "" : "sidebar-hidden"}`}>
            <aside className="sidebar social-sidebar">
              <button className="secondary-btn" onClick={() => setShowSidebar(v => !v)}>{showSidebar ? "◀ Ẩn thanh bên" : "☰ Hiện thanh bên"}</button>
              {showSidebar && <section className="panel menu-panel">
                <h2>FongBook</h2>
                <NavLink to="/" end>⌂ Dành cho bạn</NavLink>
                <NavLink to="/create">＋ Bài viết mới</NavLink>
                <NavLink to="/saved">☆ Bài viết đã lưu</NavLink>
                <NavLink to="/profile">◉ Trang cá nhân</NavLink>
                <NavLink to="/messages">✉ Tin nhắn</NavLink>
              </section>}
            </aside>
    <section className="feed-column">

              {!isSavedPage && <div className="panel">
                <h2>Bạn đang nghĩ gì? ✨</h2>
                <div className="map-toolbar">
                  <Link className="toggle-btn route-link" to="/create">{hasDraft ? "Tiếp tục bản nháp" : "Tạo bài viết"}</Link>
                  <Link className="secondary-btn route-link" to="/map">📍 Hiện bản đồ</Link>
                </div>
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
                <label htmlFor="source-filter">Nguồn: </label>
                <select id="source-filter" value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
                  <option value="all">Tất cả nguồn</option><option value="api">Từ API</option><option value="local">Cục bộ</option>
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

        </main>
  );
}
