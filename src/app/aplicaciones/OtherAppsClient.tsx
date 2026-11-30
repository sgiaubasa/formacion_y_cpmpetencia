"use client";

import React, { useState } from "react";

interface AppEntry {
  id: string;
  name: string;
  description: string;
  url: string;
  requiresSGI: boolean;
  color: string;
  isCurrentApp?: boolean;
}

const APPS_LIST: AppEntry[] = [
  {
    id: "gestion-sgi",
    name: "Gestión SGI",
    description: "Plataforma principal de gestión interna SGI.",
    url: "https://gestion-sgi.netlify.app/",
    requiresSGI: true,
    color: "#0ea5e9"
  },
  {
    id: "formacion",
    name: "Formación y Competencia",
    description: "Portal de capacitación y evaluación de competencias.",
    url: "https://formacion-y-competencia.vercel.app/",
    requiresSGI: false,
    color: "#8b5cf6",
    isCurrentApp: true
  },
  {
    id: "mantenimiento",
    name: "SGI Mantenimiento",
    description: "Gestión de mantenimiento y operaciones.",
    url: "https://sgi-mantenimiento.onrender.com",
    requiresSGI: false,
    color: "#f59e0b"
  },
  {
    id: "proveedores",
    name: "Proveedores Compras",
    description: "Portal de gestión y evaluación de proveedores.",
    url: "https://proveedores-compras.onrender.com",
    requiresSGI: false,
    color: "#10b981"
  }
];

export default function OtherAppsClient({ isSGI }: { isSGI: boolean }) {
  const [activeApp, setActiveApp] = useState<AppEntry | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const visibleApps = APPS_LIST.filter((app) => {
    if (app.requiresSGI) return isSGI;
    return true;
  });

  if (activeApp) {
    return (
      <div
        style={
          isFullscreen
            ? {
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                backgroundColor: "#f8fafc",
                display: "flex",
                flexDirection: "column",
                padding: "0.75rem"
              }
            : {
                display: "flex",
                flexDirection: "column",
                height: "calc(100vh - 110px)",
                minHeight: "640px"
              }
        }
      >
        <div
          className="card"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.75rem 1.25rem",
            marginBottom: "0.75rem",
            borderRadius: "12px",
            borderTop: `4px solid ${activeApp.color}`,
            flexWrap: "wrap",
            gap: "0.75rem"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                setActiveApp(null);
                setIsFullscreen(false);
              }}
              className="btn btn-secondary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                padding: "0.45rem 0.9rem",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "0.84rem"
              }}
            >
              ← Volver a Otras Aplicaciones
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <span
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  backgroundColor: activeApp.color,
                  display: "inline-block"
                }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: "1rem", color: "#1e293b" }}>
                  {activeApp.name}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                  {activeApp.description}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="btn btn-secondary"
              style={{
                padding: "0.45rem 0.85rem",
                borderRadius: "8px",
                fontSize: "0.82rem",
                fontWeight: 600
              }}
            >
              {isFullscreen ? "🗗 Reducir ventana" : "⛶ Ampliar ventana"}
            </button>

            <a
              href={activeApp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{
                padding: "0.45rem 0.9rem",
                borderRadius: "8px",
                backgroundColor: activeApp.color,
                color: "white",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: "0.82rem"
              }}
            >
              ↗ Abrir en pestaña nueva
            </a>
          </div>
        </div>

        <div
          className="card"
          style={{
            flex: 1,
            padding: 0,
            borderRadius: "12px",
            overflow: "hidden",
            border: "1px solid #cbd5e1",
            backgroundColor: "#ffffff",
            display: "flex"
          }}
        >
          <iframe
            src={activeApp.url}
            title={activeApp.name}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              flex: 1
            }}
            allow="clipboard-read; clipboard-write; fullscreen"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem"
        }}
      >
        <div>
          <h1 className="page-title">Otras Aplicaciones</h1>
          <p style={{ color: "var(--text-secondary)", marginTop: "0.25rem" }}>
            Acceso directo a las diferentes plataformas del ecosistema SGI. Hacé clic en cualquiera para abrirla en una ventana aquí dentro.
          </p>
        </div>

        <div
          style={{
            padding: "0.5rem 0.85rem",
            backgroundColor: "#f1f5f9",
            borderRadius: "8px",
            color: "#64748b",
            fontSize: "0.82rem",
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: "0.45rem"
          }}
        >
          🛡️ Solo ves las apps autorizadas para tu sector
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "1.5rem",
          marginTop: "1.25rem"
        }}
      >
        {visibleApps.map((app) => (
          <div
            key={app.id}
            onClick={() => setActiveApp(app)}
            className="card"
            style={{
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              cursor: "pointer",
              borderRadius: "14px",
              borderTop: `4px solid ${app.color}`,
              boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              transition: "transform 0.15s ease, box-shadow 0.15s ease"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div
                style={{
                  backgroundColor: `${app.color}18`,
                  color: app.color,
                  width: "46px",
                  height: "46px",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.35rem",
                  fontWeight: 700
                }}
              >
                ⊞
              </div>

              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                title="Abrir en una pestaña aparte"
                style={{
                  color: "#64748b",
                  textDecoration: "none",
                  fontSize: "1.05rem",
                  padding: "0.2rem 0.4rem"
                }}
              >
                ↗
              </a>
            </div>

            <div>
              <h3 style={{ margin: "0 0 0.4rem 0", color: "#0f172a", fontSize: "1.15rem" }}>
                {app.name}
              </h3>
              <p style={{ margin: 0, color: "#64748b", fontSize: "0.88rem", lineHeight: 1.5 }}>
                {app.description}
              </p>
            </div>

            <div
              style={{
                marginTop: "auto",
                paddingTop: "0.9rem",
                borderTop: "1px solid #e2e8f0",
                fontSize: "0.82rem",
                color: app.color,
                fontWeight: 600
              }}
            >
              Abrir ventana aquí dentro →
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
