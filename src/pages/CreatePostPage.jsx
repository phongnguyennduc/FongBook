import { Link } from "react-router-dom";
import CreatePostForm from "../components/CreatePostForm";

export default function CreatePostPage({ formProps }) {
  return (
    <main className="container route-page">
      <section className="panel">
        <div className="page-heading">
          <h2>Đăng bài mới</h2>
          <Link className="secondary-btn route-link" to="/">Về bảng tin</Link>
        </div>
        <p className="muted">Chia sẻ bài viết, ảnh và vị trí với cộng đồng FongBook.</p>
        <div className="composer-tools">
          <Link className="secondary-btn route-link" to="/map">📍 {formProps.draftLocation ? "Thay đổi vị trí" : "Chọn vị trí trên bản đồ"}</Link>
        </div>
        <CreatePostForm {...formProps} />
      </section>
    </main>
  );
}
