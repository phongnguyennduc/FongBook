
import "./PostCard.css";

function PostCard({ post, onLike }) {
  return (
    <article className="post-card">
      <div className="post-header">
        <div className="avatar">{post.author.charAt(0)}</div>

        <div className="post-author">
          <strong>{post.author}</strong>
          <span>{post.time} · 🌐 Công khai</span>
        </div>

        <button className="more-btn" aria-label="Tùy chọn">
          ···
        </button>
      </div>

      <p className="post-content">{post.content}</p>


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
          👍 {post.liked ? "Đã thích" : "Thích"}
        </button>

        <button onClick={() => alert("Chức năng bình luận sẽ phát triển sau!")}>
          💬 Bình luận
        </button>

        <button onClick={() => alert("Chức năng chia sẻ sẽ phát triển sau!")}>
          ↗ Chia sẻ
        </button>
      </div>
    </article>
  );
}

export default PostCard;
