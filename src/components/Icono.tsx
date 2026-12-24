// Iconos de línea propios (24×24, trazo 1.75). Sustituyen a los emojis, que
// cambian de forma en cada sistema y no heredan el color del tema.

const TRAZOS = {
  inicio: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  farmaco: "M10.5 20.5l10-10a4.95 4.95 0 00-7-7l-10 10a4.95 4.95 0 007 7zM8.5 8.5l7 7",
  calcular: "M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01",
  guia: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21a2 2 0 002 1h13M8 8h7M8 12h5",
  algoritmo: "M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4",
  alerta: "M12 3l10 18H2zM12 10v5M12 18h.01",
  mas: "M4 7h16M4 12h16M4 17h16",
  buscar: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  gota: "M12 3s7 7.5 7 12a7 7 0 01-14 0c0-4.5 7-12 7-12z",
  onda: "M2 12h4l3-8 5 16 3-8h5",
  interaccion: "M8 3v6a4 4 0 008 0V3M12 13v8M8 21h8",
  lista: "M4 6l1.5 1.5L8 5M4 13l1.5 1.5L8 12M4 20l1.5 1.5L8 19M12 6h8M12 13h8M12 20h8",
  paciente: "M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c0-4 3.5-6 8-6s8 2 8 6",
  pregunta: "M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17h.01",
  jeringa: "M18 2l4 4M20 4l-4 4M14 4l6 6M17 7L7 17l-4 1 1-4L14 4M9 9l2 2M7 17l-5 5",
  cerebro: "M12 5a3 3 0 00-6 0 3 3 0 00-2 5 3 3 0 001 5 3 3 0 007 2zM12 5a3 3 0 016 0 3 3 0 012 5 3 3 0 01-1 5 3 3 0 01-7 2zM12 5v14",
  flecha: "M5 12h14M13 6l6 6-6 6",
  atras: "M15 5l-7 7 7 7",
  abajo: "M6 9l6 6 6-6",
  cerrar: "M6 6l12 12M18 6L6 18",
  sol: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  luna: "M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z",
  nota: "M4 4h16v12l-4 4H4zM16 20v-4h4M8 9h8M8 13h5",
  reloj: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
  info: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ n, t = 20, color = "currentColor" }: { n: NombreIcono; t?: number; color?: string }) {
  return (
    <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.75}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={TRAZOS[n]} />
    </svg>
  );
}
