"use client";

// Campo numérico que conserva lo que se teclea. Convertir a número en cada
// tecla se comía el separador: «70.» volvía a ser «70» y 70.5 acababa en 705.

import { useState } from "react";

export function leerNumero(t: string): number | null {
  const s = t.trim().replace(",", ".");
  if (s === "" || s === ".") return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function NumInput({ value, onValue, ...resto }: {
  value: number | null | undefined; onValue: (v: number | null) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  const v = value ?? null;
  const [texto, setTexto] = useState(v == null ? "" : String(v));
  // El valor cambió desde fuera (cargar paciente, «Nuevo»): se muestra ese.
  if (leerNumero(texto) !== v) setTexto(v == null ? "" : String(v));
  return (
    <input {...resto} placeholder={pista(resto.placeholder)} type="text" inputMode="decimal" autoComplete="off" value={texto}
      onChange={(e) => {
        const t = e.target.value;
        if (!/^\d*[.,]?\d*$/.test(t)) return; // solo dígitos y un separador
        setTexto(t);
        onValue(leerNumero(t));
      }} />
  );
}

/** «170» gris parece un dato ya escrito; «ej. 170» no. Los rangos quedan igual. */
const pista = (p?: string) => (p && /^[\d.,]+$/.test(p) ? `ej. ${p}` : p);

const aNumero = (v: unknown): number | null => {
  const s = String(v ?? "").trim().replace(",", ".");
  const n = s === "" ? NaN : Number(s);
  return Number.isFinite(n) ? n : null;
};

/** Sustituto directo de <input type="number">: mismo `value` y `onChange`, pero
 *  acepta coma o punto y no borra el separador mientras se escribe. */
export function InputDecimal({ value, onChange, min, max, step, type, ...resto }: React.InputHTMLAttributes<HTMLInputElement>) {
  void max; void step; void type;
  const [texto, setTexto] = useState(String(value ?? ""));
  if (aNumero(texto) !== aNumero(value)) setTexto(String(value ?? ""));
  const patron = min != null && Number(min) >= 0 ? /^\d*[.,]?\d*$/ : /^-?\d*[.,]?\d*$/;
  return (
    <input {...resto} placeholder={pista(resto.placeholder)} type="text" inputMode="decimal" autoComplete="off" value={texto}
      onChange={(e) => {
        if (!patron.test(e.target.value)) return;
        setTexto(e.target.value);
        onChange?.(e);
      }} />
  );
}
