import { useEffect, useState } from "react";

const NetworkStatus = () => {

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {

    const handleOffline = () => {
      setIsOnline(false);
      setShowPopup(true);
    };

    const handleOnline = () => {
      setIsOnline(true);
      setShowPopup(false);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };

  }, []);

  if (isOnline || !showPopup) return null;

  return (

    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100vh",
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999
      }}
    >

      <div
        style={{
          width: "380px",
          background: "#fff",
          borderRadius: "6px",
          boxShadow: "0 5px 20px rgba(0,0,0,0.3)",
          fontFamily: "Segoe UI, sans-serif"
        }}
      >

        {/* HEADER */}
        <div
          style={{
            padding: "10px 15px",
            borderBottom: "1px solid #ddd",
            fontWeight: "600",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          Error

          <span
            style={{
              cursor: "pointer",
              fontWeight: "bold"
            }}
            onClick={() => setShowPopup(false)}
          >
            ×
          </span>
        </div>

        {/* BODY */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "15px",
            padding: "20px"
          }}
        >

          <div
            style={{
              fontSize: "28px",
              color: "#d93025"
            }}
          >
            ❌
          </div>

          <div>
            This network connection does not exist.
            <br />
            Check your connection and try again.
          </div>

        </div>

        {/* FOOTER */}
        <div
          style={{
            textAlign: "right",
            padding: "10px 15px",
            borderTop: "1px solid #ddd"
          }}
        >
          <button
            onClick={() => setShowPopup(false)}
            style={{
              padding: "6px 18px",
              border: "1px solid #999",
              background: "#f3f3f3",
              cursor: "pointer"
            }}
          >
            OK
          </button>
        </div>

      </div>

    </div>

  );

};

export default NetworkStatus;