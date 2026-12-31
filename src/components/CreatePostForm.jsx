export default function CreatePostForm({
  handleCreatePost, newTopic, setNewTopic, sending, newPostContent,
  setNewPostContent, setSendError, maxPostLength, attachment, setAttachment,
  imageLoading, draftLocation, setDraftLocation, handleImageChange, sendError
}) {
  return (
    <form className="create-fields" onSubmit={handleCreatePost}>
                <label htmlFor="new-topic">Chủ đề bài viết: </label>
                <select id="new-topic" value={newTopic} disabled={sending} onChange={e => setNewTopic(e.target.value)}>
                  <option>Học tập</option><option>Công nghệ</option><option>Chia sẻ</option>
                </select>
                <textarea
                  aria-label="Nội dung bài viết"
                  maxLength={maxPostLength}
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
                  <span>{newPostContent.length}/{maxPostLength}</span>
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
                </form>
  );
}
