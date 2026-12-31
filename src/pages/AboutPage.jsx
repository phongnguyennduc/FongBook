import { Link } from "react-router-dom";
import avatar from "../assets/avatar.jpg";

export default function AboutPage() {
  return (
    <main className="container route-page">
      <section className="panel developer-panel">
        <img src={avatar} alt="Ảnh đại diện nhà phát triển" />
        <div>
          <p className="muted">Nhà phát triển FongBook</p>
          <h1>Nguyễn Đức Khánh Phong</h1>
          <p>Sinh viên ITC · Định hướng phát triển phần mềm</p>
          <p>FongBook là dự án thực hành môn Ứng dụng Web, phát triển qua từng buổi học React.</p>
          <Link to="/profile" className="secondary-btn route-link">Xem hồ sơ cá nhân</Link>
        </div>
      </section>
      <section className="panel">
        <h2>Letters Social Mini 5.0</h2>
        <p>Một ứng dụng mạng xã hội Front-end sử dụng React và Vite.</p>
        <div className="tech-list">{["React", "Props & State", "REST API", "Mapbox", "React Router", "LocalStorage"].map(tech => <span key={tech}>{tech}</span>)}</div>
        <p className="muted">API và tính năng mạng xã hội chạy ở chế độ thực hành, không có hệ thống đăng nhập hoặc cơ sở dữ liệu chung.</p>
      </section>
    </main>
  );
}
