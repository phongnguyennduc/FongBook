import { useEffect } from "react";
import PostCard from "./PostCard";

export default function NewsFeed({ posts, onLike, onDelete, onEdit, onComment, onEditComment, onDeleteComment, onSave, onRepost, onShare, emptyMessage }) {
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

