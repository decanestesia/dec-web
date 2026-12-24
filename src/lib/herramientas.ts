// src/lib/herramientas.ts
//
// Lista única de calculadoras, guías y algoritmos. La usan los tres índices,
// la búsqueda (⌘K), la portada y las cifras: añadir una herramienta aquí la
// hace aparecer en todos. scripts/verificar-web.mjs comprueba que cada carpeta
// de src/app esté en esta lista y al revés.

export interface Herramienta {
  href: string;
  titulo: string;
  resumen: string;
  sigla: string;
  grupo: string;
}

export const CALCULADORAS: Herramienta[] = [
  { href: "/calculadora", titulo: "Infusión de fármacos", resumen: "De dosis a mL/h y de mL/h a dosis", sigla: "INFUSIÓN", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/concentracion-plasmatica", titulo: "Concentración plasmática", resumen: "Estimación farmacocinética (fentanilo, propofol, remifentanilo…)", sigla: "PK", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/anestesicos-locales", titulo: "Anestésicos locales (LAST)", resumen: "Dosis máxima por peso, mg↔mL, tratamiento de LAST", sigla: "LAST", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/opioides-equianalgesia", titulo: "Equianalgesia de opioides", resumen: "Conversión entre opioides con tolerancia cruzada", sigla: "OPIO", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/emergencia-pediatrica", titulo: "Emergencias pediátricas", resumen: "Dosis de reanimación por peso (PALS/APLS)", sigla: "PEDS", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/mac", titulo: "MAC (concentración alveolar mínima)", resumen: "MAC ajustada por edad, MAC-awake, MAC-BAR, N₂O", sigla: "MAC", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/reversion-neuromuscular", titulo: "Reversión neuromuscular", resumen: "Sugammadex / neostigmina según TOF", sigla: "REVERSA", grupo: "Dosis y fármacos" },
  { href: "/calculadoras/salino-hipertonico", titulo: "Salino hipertónico", resumen: "Preparación NaCl 3% / 7.5% / 23.4%", sigla: "NaCl", grupo: "Sangre, líquidos y electrolitos" },
  { href: "/calculadoras/electrolitos", titulo: "Electrolitos y gases", resumen: "Ácido-base, anión gap, déficit de agua, corrección de Na", sigla: "ABG", grupo: "Sangre, líquidos y electrolitos" },
  { href: "/calculadoras/rotem-teg", titulo: "ROTEM / TEG", resumen: "Análisis viscoelástico interpretado + manejo", sigla: "VISCO", grupo: "Sangre, líquidos y electrolitos" },
  { href: "/calculadoras/perdida-sanguinea-maxima", titulo: "Pérdida sanguínea máxima (MABL)", resumen: "Volemia + pérdida permitida por hematocrito", sigla: "MABL", grupo: "Sangre, líquidos y electrolitos" },
  { href: "/calculadoras/fluidoterapia", titulo: "Fluidoterapia perioperatoria", resumen: "Mantenimiento 4-2-1, déficit, Parkland", sigla: "FLUIDOS", grupo: "Sangre, líquidos y electrolitos" },
  { href: "/calculadoras/ventilacion", titulo: "Ventilación y vía aérea", resumen: "Vt, TET (tamaño/profundidad), LMA, hoja — adultos y niños", sigla: "VENT", grupo: "Vía aérea y ventilación" },
  { href: "/calculadoras/rox", titulo: "Índice ROX", resumen: "Predicción de fracaso de cánula nasal de alto flujo", sigla: "ROX", grupo: "Vía aérea y ventilación" },
  { href: "/calculadoras/antropometria", titulo: "Antropometría", resumen: "IMC, IBW, LBM, ABW, VSC, volemia (TBV), PSP", sigla: "ANTHRO", grupo: "Paciente y riesgo" },
  { href: "/calculadoras/apfel", titulo: "Escala de Apfel (NVPO)", resumen: "Riesgo de náusea y vómito postoperatorio", sigla: "PONV", grupo: "Paciente y riesgo" },
  { href: "/calculadoras/riesgo-cardiaco", titulo: "Riesgo cardíaco perioperatorio", resumen: "RCRI (índice de Lee) + METs / DASI", sigla: "RCRI", grupo: "Paciente y riesgo" },
  { href: "/calculadoras/stop-bang", titulo: "STOP-BANG (AOS)", resumen: "Cribado de apnea obstructiva del sueño", sigla: "OSA", grupo: "Paciente y riesgo" },
  { href: "/calculadoras/qtc", titulo: "QTc y riesgo de torsades", resumen: "Bazett/Fridericia + fármacos que prolongan QT", sigla: "QTc", grupo: "Paciente y riesgo" },
  { href: "/calculadoras/aclaramiento-creatinina", titulo: "Aclaramiento de creatinina", resumen: "Cockcroft-Gault + ajuste de dosis renal", sigla: "CrCl", grupo: "Paciente y riesgo" },
];

export const GUIAS: Herramienta[] = [
  { href: "/guias/hipertermia-maligna", titulo: "Hipertermia maligna", resumen: "Reconocimiento, manejo paso a paso, dantroleno por peso, línea MHAUS", sigla: "MH", grupo: "Crisis en quirófano" },
  { href: "/guias/anafilaxia", titulo: "Anafilaxia perioperatoria", resumen: "Grados, adrenalina titulada, fluidos, triptasa", sigla: "ANAF", grupo: "Crisis en quirófano" },
  { href: "/guias/broncoespasmo-laringoespasmo", titulo: "Broncoespasmo y laringoespasmo", resumen: "Larson, profundizar, salbutamol, adrenalina, Mg", sigla: "BRONCO", grupo: "Crisis en quirófano" },
  { href: "/guias/serotoninergico-nms", titulo: "Serotoninérgico y NMS", resumen: "Clonus vs rigidez, ciproheptadina, dantroleno", sigla: "SS/NMS", grupo: "Crisis en quirófano" },
  { href: "/guias/paro-perioperatorio", titulo: "Paro perioperatorio (ACLS)", resumen: "Causas reversibles, LAST, dosis, cesárea perimortem", sigla: "ACLS", grupo: "Crisis en quirófano" },
  { href: "/guias/arritmias", titulo: "Arritmias y bloqueos", resumen: "Bradicardia, bloqueo AV, TSV, FA, TV, torsades, paro, cardioversión", sigla: "ARRIT", grupo: "Crisis en quirófano" },
  { href: "/guias/sepsis-perioperatoria", titulo: "Sepsis y shock séptico", resumen: "Paquete 1ª hora, fluidos, noradrenalina, foco", sigla: "SEPSIS", grupo: "Crisis en quirófano" },
  { href: "/guias/espinal-alta-total", titulo: "Bloqueo espinal alto / total", resumen: "Reconocer, soporte ventilatorio, vasopresores", sigla: "ESPINAL", grupo: "Crisis en quirófano" },
  { href: "/guias/embolia-gaseosa-venosa", titulo: "Embolia gaseosa venosa (VAE)", resumen: "Detección, Durant, aspirar CVC, soporte", sigla: "VAE", grupo: "Crisis en quirófano" },
  { href: "/guias/disreflexia-autonomica", titulo: "Disreflexia autonómica", resumen: "Lesión ≥T6, HTA paroxística, retirar estímulo", sigla: "DA", grupo: "Crisis en quirófano" },
  { href: "/guias/reaccion-protamina", titulo: "Reacción a la protamina", resumen: "Tipos I-III, HTP catastrófica, soporte VD", sigla: "PROTAMINA", grupo: "Crisis en quirófano" },
  { href: "/guias/crisis-hipertension-pulmonar", titulo: "Crisis de hipertensión pulmonar", resumen: "iNO, prostaciclina, soporte VD, noradrenalina", sigla: "HTP", grupo: "Crisis en quirófano" },
  { href: "/guias/status-epilepticus", titulo: "Estado epiléptico perioperatorio", resumen: "Benzo → levetiracetam/fosfenitoína → infusión", sigla: "STATUS", grupo: "Crisis en quirófano" },
  { href: "/guias/metahemoglobinemia", titulo: "Metahemoglobinemia", resumen: "Cianosis refractaria, azul de metileno, G6PD", sigla: "MetHb", grupo: "Crisis en quirófano" },
  { href: "/guias/sindrome-reperfusion-aortico", titulo: "Reperfusión por desclampaje aórtico", resumen: "Desclampaje gradual, precarga, vasopresores", sigla: "AORTA", grupo: "Crisis en quirófano" },
  { href: "/guias/isquemia-miocardica-perioperatoria", titulo: "Isquemia miocárdica perioperatoria", resumen: "MINS/IAM tipo 2, troponina, aporte/demanda", sigla: "MINS", grupo: "Crisis en quirófano" },
  { href: "/guias/aspiracion-mendelson", titulo: "Aspiración pulmonar (Mendelson)", resumen: "Prevención, RSI, manejo agudo, sin lavado ni ATB de rutina", sigla: "ASPIR", grupo: "Crisis en quirófano" },
  { href: "/guias/hemorragia-postparto", titulo: "Hemorragia posparto (HPP)", resumen: "4 T, uterotónicos, TXA, transfusión masiva", sigla: "HPP", grupo: "Obstetricia" },
  { href: "/guias/preeclampsia-eclampsia", titulo: "Preeclampsia y eclampsia", resumen: "Sulfato de Mg, HTA severa, neuroaxial", sigla: "PE", grupo: "Obstetricia" },
  { href: "/guias/embolia-liquido-amniotico", titulo: "Embolia de líquido amniótico", resumen: "Colapso + CID, soporte, A-OK, cesárea perimortem", sigla: "ELA", grupo: "Obstetricia" },
  { href: "/guias/feocromocitoma-crisis-htn", titulo: "Feocromocitoma y crisis HTA", resumen: "Alfa antes de beta, fentolamina, manejo intraop", sigla: "FEO", grupo: "Endocrino y paciente especial" },
  { href: "/guias/tormenta-tiroidea", titulo: "Tormenta tiroidea", resumen: "Burch-Wartofsky, PTU, yodo, betabloqueo, esteroide", sigla: "TT", grupo: "Endocrino y paciente especial" },
  { href: "/guias/insuficiencia-suprarrenal", titulo: "Insuficiencia suprarrenal y dosis de estrés", resumen: "Hidrocortisona, dosis de estrés por cirugía", sigla: "ADRENAL", grupo: "Endocrino y paciente especial" },
  { href: "/guias/crisis-celulas-falciformes", titulo: "Crisis de células falciformes", resumen: "Evitar hipoxia/frío/acidosis, transfusión, STA", sigla: "SICKLE", grupo: "Endocrino y paciente especial" },
  { href: "/guias/paciente-renal-dialisis", titulo: "Paciente renal / en diálisis", resumen: "Momento de la diálisis, hiperpotasemia, ajuste por ClCr, fístula", sigla: "RENAL", grupo: "Endocrino y paciente especial" },
  { href: "/guias/insuficiencia-hepatica-perioperatoria", titulo: "Hepatopatía / cirrosis perioperatoria", resumen: "Child-Pugh/MELD, coagulopatía rebalanceada, viscoelástico, cisatracurio, perfusión", sigla: "HEPATO", grupo: "Endocrino y paciente especial" },
  { href: "/guias/paciente-marcapasos-dai", titulo: "Marcapasos / DAI perioperatorio", resumen: "Interferencia del electrobisturí, imán, reprogramación", sigla: "DECI", grupo: "Endocrino y paciente especial" },
  { href: "/guias/obesidad-perioperatoria", titulo: "Obesidad mórbida perioperatoria", resumen: "Vía aérea en rampa, dosis por peso magro/ideal/real, AOS", sigla: "OBESO", grupo: "Endocrino y paciente especial" },
  { href: "/guias/extubacion", titulo: "Extubación y destete", resumen: "Criterios, SBT, RSBI, prueba de fuga, predictores de reintubación", sigla: "WEAN", grupo: "Manejo perioperatorio" },
  { href: "/guias/transfusion", titulo: "Transfusión y hemoderivados", resumen: "Umbrales, dosis, velocidad, compatibilidad, transfusión masiva", sigla: "TX", grupo: "Manejo perioperatorio" },
  { href: "/guias/anticoagulantes-perioperatorio", titulo: "Anticoagulantes y neuroaxial (ASRA)", resumen: "Intervalos de suspensión, terapia puente, reinicio", sigla: "ASRA", grupo: "Manejo perioperatorio" },
  { href: "/guias/nvpo-manejo", titulo: "NVPO: profilaxis y rescate", resumen: "Multimodal, dosis, rescate por clase distinta", sigla: "NVPO", grupo: "Manejo perioperatorio" },
  { href: "/guias/delirium-emergencia", titulo: "Delirium y agitación al despertar", resumen: "CAM-ICU, PAED, prevención, dexmedetomidina", sigla: "DELIRIUM", grupo: "Manejo perioperatorio" },
  { href: "/guias/bloqueos-regionales", titulo: "Bloqueos regionales", resumen: "TAP, ESP, PECS, nervios · volúmenes y dosis máx", sigla: "REGIONAL", grupo: "Manejo perioperatorio" },
  { href: "/guias/dolor-agudo-postoperatorio", titulo: "Dolor agudo postoperatorio (multimodal)", resumen: "Multimodal con menos opioides, ketamina, lidocaína, regional, ERAS", sigla: "DOLOR", grupo: "Manejo perioperatorio" },
];

export const ALGORITMOS: Herramienta[] = [
  { href: "/algoritmos/rsi", titulo: "Secuencia rápida (RSI)", resumen: "Las 7 P, inducción + relajante, dosis", sigla: "RSI", grupo: "Intubación planificada" },
  { href: "/algoritmos/dsi", titulo: "Secuencia diferida (DSI)", resumen: "Ketamina para preoxigenar al agitado", sigla: "DSI", grupo: "Intubación planificada" },
  { href: "/algoritmos/kobi", titulo: "Ketamina espontánea (KOBI)", resumen: "Sin relajante, mantiene ventilación", sigla: "KOBI", grupo: "Intubación planificada" },
  { href: "/algoritmos/intubacion-despierto", titulo: "Intubación despierto (fibro)", resumen: "Sedación consciente + anestesia tópica", sigla: "AWAKE", grupo: "Intubación planificada" },
  { href: "/algoritmos/oxigenacion-apneica", titulo: "Preoxigenación y oxigenación apneica", resumen: "THRIVE, NODESAT, EtO₂ objetivo", sigla: "APNEA", grupo: "Intubación planificada" },
  { href: "/algoritmos/rsa", titulo: "Vía aérea de secuencia rápida (RSA)", resumen: "Supraglótico tras inducción + parálisis", sigla: "RSA", grupo: "Intubación planificada" },
  { href: "/algoritmos/vortex", titulo: "Enfoque Vortex (CICO)", resumen: "3 líneas de vida · ayuda cognitiva", sigla: "VORTEX", grupo: "Vía aérea difícil" },
  { href: "/algoritmos/das-intubacion-dificil", titulo: "Intubación difícil (DAS 2025)", resumen: "Plan A-B-C-D no anticipada", sigla: "DAS", grupo: "Vía aérea difícil" },
  { href: "/algoritmos/cico-efona", titulo: "CICO / eFONA", resumen: "Cricotiroidotomía con bisturí, bougie y tubo", sigla: "eFONA", grupo: "Vía aérea difícil" },
  { href: "/algoritmos/via-aerea-dificil-pediatrica", titulo: "Vía aérea difícil pediátrica", resumen: "DAS-PIA/APA, anatomía, tamaños", sigla: "PEDS", grupo: "Vía aérea difícil" },
  { href: "/algoritmos/asa-via-aerea-dificil", titulo: "Algoritmo ASA 2022", resumen: "Despierto vs inducción · acceso invasivo", sigla: "ASA", grupo: "Vía aérea difícil" },
  { href: "/algoritmos/perls", titulo: "Reanimación perioperatoria (PeRLS)", resumen: "ASA 2025 · bradicardia, taquicardia, paro · H y T", sigla: "PeRLS", grupo: "Hemodinamia y paro" },
  { href: "/algoritmos/hipotension-intraoperatoria", titulo: "Hipotensión intraoperatoria", resumen: "Diferencial rápido por causa + manejo dirigido", sigla: "HIPOTA", grupo: "Hemodinamia y paro" },
];

export const TODAS = [...CALCULADORAS, ...GUIAS, ...ALGORITMOS];

/** Agrupa conservando el orden de la lista. */
export function porGrupo(lista: Herramienta[]): [string, Herramienta[]][] {
  const m = new Map<string, Herramienta[]>();
  for (const h of lista) m.set(h.grupo, [...(m.get(h.grupo) ?? []), h]);
  return [...m];
}
