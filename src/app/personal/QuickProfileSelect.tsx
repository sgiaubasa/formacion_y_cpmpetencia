"use client";

import React, { useState, useMemo } from "react";
import { matchesSectorAndGerencia, BASES_OPERATIVAS } from "@/lib/constants";
import { quickUpdateEmployeeProfileAndBase } from "./actions";

interface ProfileOption {
  id: number;
  title: string;
  gerencia?: string | null;
}

export function QuickProfileSelect({
  employeeId,
  sectorName,
  baseOperativa,
  currentProfileId,
  allProfiles
}: {
  employeeId: number;
  sectorName: string;
  baseOperativa?: string | null;
  currentProfileId: number | null;
  allProfiles: ProfileOption[];
}) {
  const [selectedId, setSelectedId] = useState<string>(
    currentProfileId ? String(currentProfileId) : ""
  );
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const matchingProfiles = useMemo(() => {
    const filtered = allProfiles.filter(
      (p) =>
        matchesSectorAndGerencia(sectorName, p.gerencia) ||
        (baseOperativa && matchesSectorAndGerencia(baseOperativa, p.gerencia))
    );
    const list = filtered.length > 0 ? filtered : allProfiles;

    if (currentProfileId && !list.some((p) => p.id === currentProfileId)) {
      const currentObj = allProfiles.find((p) => p.id === currentProfileId);
      if (currentObj) return [currentObj, ...list];
    }
    return list;
  }, [allProfiles, sectorName, baseOperativa, currentProfileId]);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedId(val);
    setSaving(true);
    setSavedOk(false);
    try {
      const res = await quickUpdateEmployeeProfileAndBase(
        employeeId,
        val ? parseInt(val, 10) : null
      );
      if (res.ok) {
        setSavedOk(true);
        setTimeout(() => setSavedOk(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
      <select
        value={selectedId}
        onChange={handleChange}
        disabled={saving}
        className="form-input"
        style={{
          padding: "0.3rem 0.5rem",
          fontSize: "0.8rem",
          minWidth: "185px",
          maxWidth: "260px",
          borderRadius: "6px",
          fontWeight: selectedId ? 600 : 400,
          backgroundColor: selectedId ? "#f0fdf4" : "#ffffff",
          borderColor: selectedId ? "#86efac" : "#cbd5e1",
          color: selectedId ? "#166534" : "#64748b",
          cursor: saving ? "wait" : "pointer"
        }}
        title="Seleccionar o cambiar Perfil de Puesto directamente"
      >
        <option value="">-- Sin perfil asignado --</option>
        {matchingProfiles.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>
      {saving && (
        <span style={{ fontSize: "0.75rem", color: "#0284c7", fontWeight: 600 }}>⏳</span>
      )}
      {savedOk && (
        <span style={{ fontSize: "0.75rem", color: "#16a34a", fontWeight: 700 }} title="Perfil guardado">
          ✓
        </span>
      )}
    </div>
  );
}

export function QuickBaseSelect({
  employeeId,
  currentProfileId,
  currentBase
}: {
  employeeId: number;
  currentProfileId: number | null;
  currentBase?: string | null;
}) {
  const [selectedBase, setSelectedBase] = useState<string>(currentBase || "");
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedBase(val);
    setSaving(true);
    setSavedOk(false);
    try {
      const res = await quickUpdateEmployeeProfileAndBase(
        employeeId,
        currentProfileId,
        val || null
      );
      if (res.ok) {
        setSavedOk(true);
        setTimeout(() => setSavedOk(false), 2500);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
      <select
        value={selectedBase}
        onChange={handleChange}
        disabled={saving}
        className="form-input"
        style={{
          padding: "0.28rem 0.45rem",
          fontSize: "0.8rem",
          minWidth: "130px",
          borderRadius: "6px",
          fontWeight: selectedBase ? 600 : 400,
          backgroundColor: "#ffffff",
          color: selectedBase ? "#334155" : "#94a3b8",
          cursor: saving ? "wait" : "pointer"
        }}
        title="Asignar o cambiar Base Operativa / Sitio"
      >
        <option value="">- Sin sitio -</option>
        {BASES_OPERATIVAS.map((b) => (
          <option key={b} value={b}>
            📍 {b}
          </option>
        ))}
      </select>
      {saving && <span style={{ fontSize: "0.75rem" }}>⏳</span>}
      {savedOk && <span style={{ fontSize: "0.75rem", color: "#16a34a", fontWeight: 700 }}>✓</span>}
    </div>
  );
}
