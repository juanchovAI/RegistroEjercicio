import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import ParticipantMenu from "./ParticipantMenu";

export default function Layout({ participantes }) {
  const [isOpen, setIsOpen] = useState(false);

  // Cerrar con ESC
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Evita scroll del body cuando drawer está abierto
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <div className="app">
      {/* Sidebar desktop */}
      <div className="sidebarDesktop">
        <ParticipantMenu participantes={participantes} variant="sidebar" onNavigate={() => {}} />
      </div>

      {/* Topbar mobile/tablet */}
      <div className="topbarMobile">
        <button className="iconBtn" onClick={() => setIsOpen(true)} aria-label="Abrir menú">
          ☰
        </button>
        <div className="topbarTitle">Músculo o Plata</div>
        <div style={{ width: 40 }} />
      </div>

      {/* Drawer mobile/tablet */}
      {isOpen ? (
        <>
          <div className="overlay" onClick={() => setIsOpen(false)} />
          <div className="drawer" role="dialog" aria-modal="true" aria-label="Menú">
            <div className="drawerHeader">
              <div className="drawerTitle">Menú</div>
              <button className="iconBtn" onClick={() => setIsOpen(false)} aria-label="Cerrar menú">
                ✕
              </button>
            </div>

            <ParticipantMenu
              participantes={participantes}
              variant="drawer"
              onNavigate={() => setIsOpen(false)}
            />
          </div>
        </>
      ) : null}

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
