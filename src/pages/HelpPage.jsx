import { Link } from "react-router-dom";

export default function HelpPage() {
  return (
    <main className="container route-page">
      <section className="panel help-page">
        <h1>Trợ giúp</h1>
        <details><summary>Đăng bài viết như thế nào?</summary><p>Chọn Đăng bài, nhập nội dung và chủ đề, rồi gửi bài.</p><Link to="/create">Mở trang đăng bài</Link></details>
        <details><summary>Đính kèm vị trí ra sao?</summary><p>Chọn điểm hoặc tìm địa điểm trên bản đồ rồi nhấn Sử dụng vị trí này cho bài đăng. Vị trí sẽ xuất hiện trong Form.</p><Link to="/map">Mở bản đồ</Link></details>
        <details><summary>Tại sao bản đồ không hiển thị?</summary><p>Kiểm tra public token Mapbox, kết nối Internet và giới hạn URL. Không dùng secret token.</p></details>
        <details><summary>Dữ liệu có còn sau khi F5 không?</summary><p>Bài đăng và tương tác được lưu trong LocalStorage trên trình duyệt này, nhưng không đồng bộ sang thiết bị khác. JSONPlaceholder chỉ mô phỏng thao tác POST.</p></details>
        <details><summary>SPA là gì?</summary><p>SPA thay đổi trang bằng React Router mà không tải lại toàn bộ tài liệu HTML, nên State trong App được giữ lại.</p></details>
        <Link className="secondary-btn route-link" to="/">Về bảng tin</Link>
      </section>
    </main>
  );
}
