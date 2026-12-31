import "./PostCard.css";
import { lazy, Suspense, useState } from "react";

function MapLoadFailure() {
  return <p role="alert" className="map-warning">Không tải được bản đồ. Hãy kiểm tra kết nối và tải lại trang.</p>;
}
const MapView = lazy(() => import("./MapView").catch(() => ({ default: MapLoadFailure })));

function PostCard({ post, onLike, onDelete, onEdit, onComment, onEditComment, onDeleteComment, onSave, onRepost, onShare }) {
  const [expanded, setExpanded] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const isLongPost = post.content.length > 120;
  const commentList = post.commentList ?? [];
  const [showComments, setShowComments] = useState(commentList.length > 0);
  const [commentText, setCommentText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");


  return (
    <article className="post-card">
      <div className="post-menu">
        <div className="avatar">{post.author.charAt(0)}</div>

        <div className="post-author">
          <strong>{post.author}</strong>
          <span>{post.time} · 🌐 Công khai</span>
        </div>
        <details>
          <summary className="more-btn">···</summary>

          <div className="dropdown-menu">
            <button onClick={() => onEdit(post.id)}>
              ✏️ Chỉnh sửa bài viết
            </button>

            <button onClick={() => onDelete(post.id)}>🗑️ Xóa bài viết</button>
          </div>
        </details>
      </div>

      {post.originalAuthor && <p className="repost-label">↻ Đăng lại từ {post.originalAuthor}</p>}
      <div className="post-labels">
        <p className="post-topic">{post.topic}</p>
        <span className={String(post.id).startsWith("api-") ? "source-badge api" : "source-badge"}>{String(post.id).startsWith("api-") ? "REST API" : "Cục bộ"}</span>
      </div>
      <p className="post-content">{expanded || !isLongPost ? post.content : post.content.slice(0, 120) + "..."}</p>
      {isLongPost && <button type="button" className="read-more" onClick={() => setExpanded(v => !v)}>{expanded ? "Thu gọn" : "Xem thêm"}</button>}

      {post.location && Number.isFinite(post.location.lat) && Number.isFinite(post.location.lng) && (
        <div className="post-location">
          <div>
            <strong>📍 Có vị trí đính kèm</strong>
            <p>Vĩ độ: {post.location.lat.toFixed(5)} · Kinh độ: {post.location.lng.toFixed(5)}</p>
          </div>
          <button type="button" className="secondary-btn" aria-expanded={showLocation}
            onClick={() => setShowLocation(value => !value)}>
            {showLocation ? "Ẩn vị trí" : "Xem vị trí"}
          </button>
          {showLocation && (
            <div style={{ width: "100%", minWidth: 0 }}>
              <Suspense fallback={<p role="status">Đang tải bản đồ...</p>}>
                <MapView
                  key={`${post.location.lng},${post.location.lat}`}
                  initialLocation={post.location}
                  readOnly
                />
              </Suspense>
            </div>
          )}
        </div>
      )}

      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt={`Ảnh bài viết của ${post.author}`}
          className="post-photo"
        />
      )}

      {!post.imageUrl && post.image && (
        <div className={`post-image ${post.image}`}>
          <span>{post.emoji}</span>
          <strong>{post.imageTitle}</strong>
        </div>
      )}

      <div className="post-stats">
        <span>👍 ❤️ {post.likes} lượt thích</span>
        <span>{post.comments} bình luận</span>
      </div>

      <div className="post-actions">
        <button
          className={post.liked ? "liked" : ""}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>

   <button onClick={() => setShowComments(!showComments)}>
  💬 Bình luận
</button>

        <button onClick={() => onShare(post.id)}>
          ↗ Chia sẻ ({post.shares ?? 0})
        </button>
        <button onClick={() => onRepost(post.id)}>↻ Đăng lại ({post.reposts ?? 0})</button>
        <button className={post.saved ? "liked" : ""} aria-pressed={!!post.saved} onClick={() => onSave(post.id)}>{post.saved ? "★ Đã lưu" : "☆ Lưu"}</button>
      </div>
      {showComments && (
  <div className="comments-section">
    <form className="comment-input" onSubmit={e => {
      e.preventDefault();
      if (!commentText.trim()) return;
      onComment(post.id, commentText);
      setCommentText("");
    }}>
      <input
        type="text"
        placeholder="Viết bình luận..."
        aria-label="Viết bình luận"
        maxLength={500}
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
      />

      <button type="submit" disabled={!commentText.trim()}>Gửi</button>
    </form>

    {commentList.map((comment) => (
      <div className="comment-item" key={comment.id}>
        <div className="comment-item-heading">
          <strong>Bạn {comment.edited && <small>· Đã chỉnh sửa</small>}</strong>
          {editingId !== comment.id && <div className="comment-tools">
            <button type="button" onClick={() => { setEditingId(comment.id); setEditText(comment.content); }}>Sửa</button>
            <button type="button" onClick={() => onDeleteComment(post.id, comment.id)}>Xóa</button>
          </div>}
        </div>
        {editingId === comment.id ? <form className="comment-edit" onSubmit={e => {
          e.preventDefault();
          if (!editText.trim()) return;
          onEditComment(post.id, comment.id, editText);
          setEditingId(null);
        }}>
          <input aria-label="Sửa bình luận" value={editText} maxLength={500} onChange={e => setEditText(e.target.value)} />
          <div className="comment-tools">
            <button type="submit" disabled={!editText.trim()}>Lưu</button>
            <button type="button" onClick={() => setEditingId(null)}>Hủy</button>
          </div>
        </form> : <p>{comment.content}</p>}
      </div>
    ))}
  </div>
)}
    </article>
  );
}

export default PostCard;
