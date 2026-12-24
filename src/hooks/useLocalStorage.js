import { useEffect, useState } from "react";

// Hook dùng lại cho các dữ liệu đơn giản như giao diện, theo dõi, thông báo.
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn("Không lưu được dữ liệu:", error);
    }
  }, [key, value]);
  return [value, setValue];
}
