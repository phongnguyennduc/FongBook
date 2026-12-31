import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";

function MapLoadFailure() {
  return <p role="alert" className="map-warning">Không tải được thư viện Mapbox. Kiểm tra kết nối và tải lại trang để thử lại.</p>;
}
const MapView = lazy(() => import("../components/MapView").catch(() => ({ default: MapLoadFailure })));

export default function MapPage({ selectedLocation, setSelectedLocation, onChooseLocation, sending }) {
  return (
    <main className="container route-page">
      <div className="page-heading">
        <h2>Bản đồ</h2>
        <Link className="secondary-btn route-link" to="/">Về bảng tin</Link>
      </div>
      <section className="map-panel">
                    <h2>Bản đồ cộng đồng FongBook</h2>
                    <Suspense fallback={<p role="status">Đang tải thư viện Mapbox...</p>}>
                      <MapView initialLocation={selectedLocation} onLocationChange={setSelectedLocation} />
                    </Suspense>
                    <div className="map-selection">
                      {selectedLocation ? (
                        <div>
                          <strong>Vị trí đã chọn</strong>
                          <p>Vĩ độ: {selectedLocation.lat.toFixed(5)} · Kinh độ: {selectedLocation.lng.toFixed(5)}</p>
                        </div>
                      ) : <p>Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.</p>}
                      <button type="button" className="toggle-btn" disabled={!selectedLocation || sending}
                        onClick={() => { onChooseLocation({ ...selectedLocation }); }}>
                        Sử dụng vị trí này cho bài đăng
                      </button>
                    </div>
                  </section>
    </main>
  );
}
