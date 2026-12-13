import { useDebugValue, useSyncExternalStore } from "react";

const subscribe = (callback: () => void) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);

  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};

const getSnapshot = () => {
  return navigator.onLine;
};

function getServerSnapshot() {
  return true;
}

export const useOnlineStatus = () => {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  useDebugValue(isOnline ? "Connected" : "Offline");

  return isOnline;
};
