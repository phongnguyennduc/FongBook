import { Link, NavLink } from "react-router-dom";
import avatar from "../assets/avatar.jpg";
import Navigation from "./Navigation";

export default function Header({ theme, setTheme, searchText, onSearch, savedCount, unreadCount, markNotificationsRead }) {
  return (
    <>
      <header className="topbar">
        <Link className="brand route-link" to="/"><span className="brand-icon">P</span><span>FongBook</span></Link>
        <input type="search" className="top-search" aria-label="Tìm kiếm bài viết" placeholder="Tìm kiếm bài viết..."
          value={searchText} onChange={e => onSearch(e.target.value)} />
        <nav className="top-nav" aria-label="Tiện ích">
          <NavLink className="utility-link" to="/saved">☆ Đã lưu ({savedCount})</NavLink>
          <NavLink className="utility-link" to="/messages">✉ Tin nhắn</NavLink>
          <NavLink className="utility-link" to="/notifications" onClick={markNotificationsRead}>♧ Thông báo {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}</NavLink>
        </nav>
        <div className="account-actions">
          <button className="nav-icon" aria-label="Đổi giao diện sáng tối" title="Đổi giao diện sáng tối" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☀" : "☾"}</button>
          <Link className="account-button route-link" to="/profile"><img src={avatar} alt="" /> <span>Phong</span></Link>
        </div>
      </header>
      <Navigation />
    </>
  );
}
