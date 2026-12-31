import { useEffect, useRef, useState } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769];

function MapView({ onLocationChange, initialLocation, readOnly = false }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialLocationRef = useRef(initialLocation);
  const [mapError, setMapError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [ready, setReady] = useState(false);
  const token = import.meta.env.VITE_MAPBOX_TOKEN?.trim();
  const validToken = token?.startsWith("pk.") && token.length > 10 && token !== "pk.DAN_TOKEN_PUBLIC_CUA_BAN";

  // Callback mới nhất không làm bản đồ bị khởi tạo lại khi App render.
  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!validToken || !containerRef.current) return;

    let map;
    let marker;
    let geocoder;
    let disposed = false;
    const initial = initialLocationRef.current;
    const center = initial ? [initial.lng, initial.lat] : HCM;

    function updateLocation(lng, lat) {
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
      const normalizedLng = ((lng + 180) % 360 + 360) % 360 - 180;
      marker.setLngLat([normalizedLng, lat]);
      callbackRef.current?.({ lng: normalizedLng, lat });
    }
    function selectPoint(event) {
      updateLocation(event.lngLat.lng, event.lngLat.lat);
    }
    function selectResult(event) {
      const coordinates = event.result?.center ?? event.result?.geometry?.coordinates;
      if (!Array.isArray(coordinates)) return;
      setSearchError("");
      updateLocation(coordinates[0], coordinates[1]);
    }
    function handleLoad() {
      setReady(true);
      setMapError("");
    }
    function handleMapError() {
      setMapError("Không tải được một phần bản đồ. Kiểm tra Internet, token và giới hạn URL trong Mapbox.");
    }
    function handleSearchError() {
      setSearchError("Không tìm được địa điểm. Hãy kiểm tra kết nối hoặc thử từ khóa khác.");
    }

    try {
      map = new mapboxgl.Map({
        accessToken: token,
        container: containerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center,
        zoom: readOnly ? 15 : 11,
      });
      mapRef.current = map;
      map.addControl(new mapboxgl.NavigationControl(), "top-right");

      marker = new mapboxgl.Marker({ color: "#e63946" })
        .setLngLat(center).addTo(map);
      markerRef.current = marker;

      if (!readOnly) map.on("click", selectPoint);
      map.on("load", handleLoad);
      map.on("error", handleMapError);

      // Bản đồ bài đăng chỉ để xem: không thay đổi vị trí đã lưu.
      if (!readOnly) {
        geocoder = new MapboxGeocoder({
          accessToken: token,
          mapboxgl,
          marker: false,
          placeholder: "Tìm địa điểm...",
          language: "vi",
          proximity: { longitude: HCM[0], latitude: HCM[1] },
        });
        map.addControl(geocoder, "top-left");
        geocoder.on("result", selectResult);
        geocoder.on("error", handleSearchError);
      }
    } catch {
      // Không để lỗi WebGL/token làm trắng toàn bộ ứng dụng.
      queueMicrotask(() => {
        if (!disposed) setMapError("Không khởi tạo được Mapbox. Kiểm tra token, Internet và hỗ trợ WebGL của trình duyệt.");
      });
    }

    return () => {
      disposed = true;
      geocoder?.off?.("result", selectResult);
      geocoder?.off?.("error", handleSearchError);
      map?.off("click", selectPoint);
      map?.off("load", handleLoad);
      map?.off("error", handleMapError);
      marker?.remove();
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, validToken, readOnly]);

  if (!validToken) {
    return <p role="alert" className="map-warning">Chưa cấu hình VITE_MAPBOX_TOKEN. Hãy thêm public token bắt đầu bằng pk. vào .env.local rồi khởi động lại Vite.</p>;
  }

  return (
    <>
      {!ready && !mapError && <p role="status" className="map-note">Đang tải bản đồ...</p>}
      {mapError && <p role="alert" className="map-warning">{mapError}</p>}
      {searchError && <p role="alert" className="map-warning">{searchError}</p>}
      <div ref={containerRef} className="map-container" aria-label={readOnly ? "Bản đồ vị trí bài đăng" : "Bản đồ chọn vị trí"} />
    </>
  );
}

export default MapView;
