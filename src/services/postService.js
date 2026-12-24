const API_URL = "https://jsonplaceholder.typicode.com/posts";

export async function getPosts(signal) {
  const response = await fetch(API_URL + "?_limit=5", { signal });
  if (!response.ok) throw new Error("Không tải được bài viết");
  const data = await response.json();

  // Đổi cấu trúc JSONPlaceholder sang cấu trúc PostCard của FongBook.
  return data.map(item => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    topic: "Công nghệ",
    time: "Từ API",
    content: item.body,
    imageUrl: null,
    likes: 0,
    liked: false,
    comments: 0,
    commentList: [],
  }));
}

export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });
  if (!response.ok) throw new Error("Gửi bài viết thất bại");
  return response.json();
}

// Chỉ bổ sung ID chưa có, giữ nguyên Like, bình luận và chỉnh sửa cục bộ.
export function mergeApiPosts(currentPosts, apiPosts) {
  const ids = new Set(currentPosts.map(post => post.id));
  const additions = apiPosts.filter(post => {
    if (ids.has(post.id)) return false;
    ids.add(post.id);
    return true;
  });
  return [...currentPosts, ...additions];
}
