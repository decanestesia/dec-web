#!/usr/bin/env node
// Genera Kotlin nativo a partir de las funciones PURAS de las calculadoras de la web.
// Así Android aplica exactamente la lógica y los textos ya auditados: nadie reescribe
// una dosis a mano. La paridad se comprueba aparte con exportar-vectores.mjs.
//
// Uso: node scripts/exportar-calculos.mjs <dir de salida .kt>
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const C = "src/app/calculadoras/";
export const MODULOS = {
  Apfel: C + "apfel/ApfelClient.tsx",
  StopBang: C + "stop-bang/StopBangClient.tsx",
  Rox: C + "rox/RoxClient.tsx",
  Qtc: C + "qtc/QtcClient.tsx",
  RiesgoCardiaco: C + "riesgo-cardiaco/RiesgoCardiacoClient.tsx",
  CrCl: C + "aclaramiento-creatinina/CrClClient.tsx",
  Mac: C + "mac/MacClient.tsx",
  Fluidoterapia: C + "fluidoterapia/FluidoterapiaClient.tsx",
  Mabl: C + "perdida-sanguinea-maxima/MablClient.tsx",
  Reversion: C + "reversion-neuromuscular/ReversionNMClient.tsx",
  Locales: C + "anestesicos-locales/AnestesicosLocalesClient.tsx",
  Opioides: C + "opioides-equianalgesia/EquianalgesiaClient.tsx",
  Pediatria: C + "emergencia-pediatrica/EmergenciaPediatricaClient.tsx",
  Antropometria: C + "antropometria/page.tsx",
  Ventilacion: C + "ventilacion/page.tsx",
  Viscoelastico: C + "rotem-teg/page.tsx",
  Electrolitos: C + "electrolitos/page.tsx",
  Salino: C + "salino-hipertonico/page.tsx",
  Codigo: "src/app/codigo/CodigoClient.tsx",
  Paciente: "src/lib/patient/PatientContext.tsx",
};
// Presentación o utilidades que la app resuelve por su cuenta.
const OMITIR = new Set(["parseNumber", "parseDouble", "numToText", "collectFindings", "FINDING_ICON", "SEVERITY_ICON", "FIELD_TO_STATE", "EMPTY", "ALL_STAGES", "PROTOCOLS", "WEIGHT_PRESETS", "EPI_INTERVAL_S", "fmtClock", "Protocol", "newPatient", "makePatient", "emptyPatient"]);

const programa = ts.createProgram(Object.values(MODULOS), { ...ts.parseJsonConfigFileContent(ts.readConfigFile("tsconfig.json", ts.sys.readFile).config, ts.sys, ".").options, noEmit: true });
const ck = programa.getTypeChecker();
const K = ts.SyntaxKind;
const cita = (s) => JSON.stringify(s).replace(/\$/g, "\\$");
const reservadas = new Set(["in", "is", "as", "when", "val", "var", "fun", "object", "class"]);
const id = (s) => (reservadas.has(s) ? "`" + s + "`" : s);

function sinNull(t) { return ck.getNonNullableType(t); }
function esNula(t) { return t.isUnion() && t.types.some((x) => x.flags & (ts.TypeFlags.Null | ts.TypeFlags.Undefined)); }
function esNum(t) { t = sinNull(t); return !!(t.flags & ts.TypeFlags.NumberLike) || (t.isUnion() && t.types.every((x) => x.flags & ts.TypeFlags.NumberLike)); }
function esBool(t) { t = sinNull(t); return !!(t.flags & ts.TypeFlags.BooleanLike) || (t.isUnion() && t.types.every((x) => x.flags & ts.TypeFlags.BooleanLike)); }
function esTxt(t) { t = sinNull(t); return !!(t.flags & ts.TypeFlags.StringLike) || (t.isUnion() && t.types.every((x) => x.flags & ts.TypeFlags.StringLike)); }
function tipo(t, anon) {
  const q = esNula(t) ? "?" : ""; const n = sinNull(t);
  if (esNum(n)) return "Double" + q;
  if (esBool(n)) return "Boolean" + q;
  if (esTxt(n)) return "String" + q;
  if (ck.isArrayType(n)) return `List<${tipo(ck.getTypeArguments(n)[0], anon)}>` + q;
  if (["Record", "Partial"].includes(n.aliasSymbol?.name)) {
    const a = n.aliasTypeArguments; if (n.aliasSymbol.name === "Record") return `Map<${tipo(a[0], anon)}, ${tipo(a[1], anon)}>` + q;
    return tipo(a[0], anon) + q;
  }
  const s = n.aliasSymbol ?? n.symbol;
  if (s && s.name !== "__type" && s.name !== "__object") return s.name + q;
  if (anon) return anon + q;
  if (ck.getSignaturesOfType(n, ts.SignatureKind.Call).length || !ck.getPropertiesOfType(n).length || !actual) throw new Error("tipo " + ck.typeToString(t));
  const nom = "Dato" + ck.getPropertiesOfType(n).map((p) => p.name[0].toUpperCase() + p.name.slice(1)).join("");
  actual.anonimos.push(actual.clase(nom, n, "    ")); return nom + q;
}

let actual = null;
class Emisor {
  constructor() { actual = this; this.anonimos = []; this.anon = null; }
  objeto(o, t) {
    if (t && sinNull(t).aliasSymbol && ["Record", "Partial"].includes(sinNull(t).aliasSymbol.name)) return this.mapa(o);
    const nom = t ? tipo(sinNull(t), this.anon) : this.anon;
    if (!nom) throw new Error("objeto sin tipo: " + o.getText().slice(0, 80));
    return `${nom}(` + o.properties.map((p) => {
      const n = p.name.getText();
      return `${id(n)} = ` + (ts.isShorthandPropertyAssignment(p) ? id(n) : this.e(p.initializer, n));
    }).join(", ") + ")";
  }
  mapa(o) {
    return "mapOf(" + o.properties.map((p) => {
      const k = ts.isNumericLiteral(p.name) ? p.name.text + ".0" : cita(p.name.text);
      return `${k} to ${this.e(p.initializer)}`;
    }).join(", ") + ")";
  }
  cond(x) { // valor en posición booleana
    while (ts.isParenthesizedExpression(x)) x = x.expression;
    if (ts.isBinaryExpression(x) && [K.AmpersandAmpersandToken, K.BarBarToken].includes(x.operatorToken.kind))
      return `(${this.cond(x.left)} ${x.operatorToken.getText()} ${this.cond(x.right)})`;
    if (ts.isPrefixUnaryExpression(x) && x.operator === K.ExclamationToken) return `!(${this.cond(x.operand)})`;
    const t = ck.getTypeAtLocation(x);
    if (esBool(t)) return esNula(t) ? `(${this.e(x)} == true)` : this.e(x);
    if (esTxt(t)) return `!(${this.e(x)}.isNullOrEmpty())`;
    if (esNum(t)) return ts.isIdentifier(x) && esNula(t) ? `(${this.e(x)} != null && ${this.e(x)} != 0.0)` : `verdad(${this.e(x)})`;
    return `(${this.e(x)} != null)`;
  }
  e(x) {
    if (ts.isParenthesizedExpression(x)) return `(${this.e(x.expression)})`;
    if (ts.isNumericLiteral(x)) return /[.e]/i.test(x.text) ? x.text : x.text + ".0";
    if (ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) return cita(x.text);
    if (ts.isTemplateExpression(x)) {
      const piezas = [cita(x.head.text).slice(1, -1)];
      for (const s of x.templateSpans) {
        const v = this.e(s.expression);
        piezas.push("${" + (esNum(ck.getTypeAtLocation(s.expression)) ? `js(${v})` : v) + "}", cita(s.literal.text).slice(1, -1));
      }
      return '"' + piezas.join("") + '"';
    }
    if (x.kind === K.TrueKeyword) return "true";
    if (x.kind === K.FalseKeyword) return "false";
    if (x.kind === K.NullKeyword) return "null";
    if (ts.isIdentifier(x)) return x.text === "undefined" ? "null" : id(x.text);
    if (ts.isAsExpression(x)) return this.e(x.expression);
    if (ts.isNonNullExpression(x)) return this.e(x.expression) + "!!";
    if (ts.isPrefixUnaryExpression(x)) return x.operator === K.ExclamationToken ? `!(${this.cond(x.operand)})` : `${ts.tokenToString(x.operator)}${this.e(x.operand)}`;
    if (ts.isConditionalExpression(x)) return `(if (${this.cond(x.condition)}) ${this.e(x.whenTrue)} else ${this.e(x.whenFalse)})`;
    if (ts.isBinaryExpression(x)) {
      const op = x.operatorToken.kind;
      if (op === K.AsteriskAsteriskToken) return `Math.pow(${this.e(x.left)}, ${this.e(x.right)})`;
      if (op === K.AmpersandAmpersandToken || op === K.BarBarToken) return this.cond(x);
      const m = { [K.EqualsEqualsEqualsToken]: "==", [K.ExclamationEqualsEqualsToken]: "!=", [K.QuestionQuestionToken]: "?:" }[op] ?? x.operatorToken.getText();
      const L = this.e(x.left), R = this.e(x.right);
      return op === K.QuestionQuestionToken ? `(${L} ?: ${R})` : `${L} ${m} ${R}`;
    }
    if (ts.isArrayLiteralExpression(x)) {
      const T = ck.getContextualType(x) ?? ck.getTypeAtLocation(x);
      return `listOf<${tipo(ck.getTypeArguments(sinNull(T))[0], this.anon)}>(${x.elements.map((y) => this.e(y)).join(", ")})`;
    }
    if (ts.isObjectLiteralExpression(x)) return this.objeto(x, ck.getContextualType(x));
    if (ts.isPropertyAccessExpression(x)) {
      if (x.name.text === "length") { const v = this.e(x.expression); return `${v}.${esTxt(ck.getTypeAtLocation(x.expression)) ? "length" : "size"}.toDouble()`; }
      const base = ck.getTypeAtLocation(x.expression);
      const izq = this.e(x.expression);
      if (base.aliasSymbol?.name === "Record") return `${izq}.getValue(${cita(x.name.text)})`;
      return `${izq}${x.questionDotToken ? "?." : "."}${id(x.name.text)}`;
    }
    if (ts.isElementAccessExpression(x)) {
      const base = sinNull(ck.getTypeAtLocation(x.expression));
      const b = this.e(x.expression), a = this.e(x.argumentExpression);
      if (ck.isArrayType(base)) return `${b}[(${a}).toInt()]`;
      return base.aliasSymbol?.name === "Partial" ? `${b}[${a}]` : `${b}.getValue(${a})`;
    }
    if (ts.isArrowFunction(x)) {
      const ps = x.parameters.map((p) => p.name.getText()).join(", ");
      return `{ ${ps} -> ${this.e(x.body)} }`;
    }
    if (ts.isCallExpression(x)) return this.llamada(x);
    throw new Error("expresión " + K[x.kind] + ": " + x.getText().slice(0, 80));
  }
  llamada(x) {
    const f = x.expression, a = x.arguments.map((y) => (ts.isSpreadElement(y) ? this.e(y.expression) : this.e(y)));
    if (ts.isIdentifier(f) && f.text === "String") return esNum(ck.getTypeAtLocation(x.arguments[0])) ? `js(${a[0]})` : `(${a[0]}).toString()`;
    if (ts.isIdentifier(f)) return `${f.text}(${a.join(", ")})`;
    const o = f.expression, m = f.name.text;
    if (o.getText() === "Math") {
      const M = { round: "redondeo", trunc: "kotlin.math.truncate", min: "minOf", max: "maxOf", sqrt: "kotlin.math.sqrt", cbrt: "Math.cbrt", pow: "Math.pow", log: "kotlin.math.ln", exp: "kotlin.math.exp", ceil: "kotlin.math.ceil", floor: "kotlin.math.floor", abs: "kotlin.math.abs" }[m];
      if (!M) throw new Error("Math." + m);
      return `${M}(${a.join(", ")})`;
    }
    const v = ["Array", "Object"].includes(o.getText()) ? "" : this.e(o);
    switch (m) {
      case "toFixed": return `fijo(${v}, ${a[0] ?? "0.0"})`;
      case "toString": return `js(${v})`;
      case "toLowerCase": return `${v}.lowercase()`;
      case "join": return `${v}.joinToString(${a[0]})`;
      case "push": return ts.isSpreadElement(x.arguments[0]) ? `${v}.addAll(${a[0]})` : `${v}.add(${a[0]})`;
      case "slice": if (!a.length) return `${v}.toList()`; break;
      case "find": case "filter": case "map": return `${v}.${m} ${a[0]}`;
      case "sort": { const [p, q] = x.arguments[0].parameters.map((z) => z.name.getText()); return `${v}.sortedWith { ${p}, ${q} -> (${this.e(x.arguments[0].body)}).compareTo(0.0) }`; }
    }
    throw new Error("llamada " + x.getText().slice(0, 90));
  }
  s(n, t) { // sentencias
    if (ts.isBlock(n)) return n.statements.map((y) => this.s(y, t)).join("\n");
    if (ts.isReturnStatement(n)) return `${t}return ${n.expression ? this.e(n.expression) : ""}`;
    if (ts.isIfStatement(n)) return `${t}if (${this.cond(n.expression)}) {\n${this.s(n.thenStatement, t + "    ")}\n${t}}` + (n.elseStatement ? ` else {\n${this.s(n.elseStatement, t + "    ")}\n${t}}` : "");
    if (ts.isVariableStatement(n)) return n.declarationList.declarations.map((d) => {
      if (ts.isObjectBindingPattern(d.name)) return d.name.elements.map((b) => `${t}val ${id(b.name.getText())} = ${this.e(d.initializer)}.${id(b.name.getText())}`).join("\n");
      const T = ck.getTypeAtLocation(d.name); const cte = n.declarationList.flags & ts.NodeFlags.Const;
      const nom = id(d.name.getText());
      if (d.initializer && ts.isArrowFunction(d.initializer)) return this.funcion(nom, d.initializer, t);
      if (ck.isArrayType(T) && d.initializer && ts.isArrayLiteralExpression(d.initializer) && !d.initializer.elements.length) return `${t}val ${nom} = mutableListOf<${tipo(ck.getTypeArguments(T)[0], this.anon)}>()`;
      return `${t}${cte ? "val" : "var"} ${nom}${d.type || !d.initializer ? ": " + tipo(d.type ? ck.getTypeFromTypeNode(d.type) : T, this.anon) : ""}${d.initializer ? " = " + this.e(d.initializer) : ""}`;
    }).join("\n");
    if (ts.isExpressionStatement(n)) return t + this.e(n.expression);
    if (ts.isSwitchStatement(n)) {
      let grupo = []; const r = [];
      for (const c of n.caseBlock.clauses) {
        if (ts.isDefaultClause(c)) { r.push(`${t}    else -> {\n${c.statements.map((y) => this.s(y, t + "        ")).join("\n")}\n${t}    }`); continue; }
        grupo.push(this.e(c.expression)); if (!c.statements.length) continue;
        const cuerpo = c.statements.filter((y) => !ts.isBreakStatement(y));
        r.push(`${t}    ${grupo.join(", ")} -> {\n${cuerpo.map((y) => this.s(y, t + "        ")).join("\n")}\n${t}    }`); grupo = [];
      }
      if (!n.caseBlock.clauses.some(ts.isDefaultClause)) r.push(`${t}    else -> error("caso no previsto")`);
      return `${t}when (${this.e(n.expression)}) {\n${r.join("\n")}\n${t}}`;
    }
    throw new Error("sentencia " + K[n.kind]);
  }
  funcion(nom, f, t) {
    const sig = ck.getSignatureFromDeclaration(f); let r = ck.getReturnTypeOfSignature(sig); this.anon = null;
    const base = sinNull(r); const s = base.aliasSymbol ?? base.symbol;
    if (s && ["__type", "__object"].includes(s.name)) { this.anon = nom[0].toUpperCase() + nom.slice(1) + "Res"; this.anonimos.push(this.clase(this.anon, base, "    ")); }
    const ps = f.parameters.map((p) => `${id(p.name.getText())}: ${this.param(nom, p)}${p.initializer ? " = " + this.e(p.initializer) : p.questionToken ? " = null" : ""}`).join(", ");
    const cuerpo = ts.isBlock(f.body) ? `{\n${this.s(f.body, t + "    ")}\n${t}}` : `= ${this.e(f.body)}`;
    return `${t}fun ${nom}(${ps}): ${tipo(r, this.anon)} ${cuerpo}`;
  }
  param(fn, p) {
    const T = ck.getTypeAtLocation(p); const s = sinNull(T).symbol;
    if (!s || s.name !== "__type" || sinNull(T).aliasSymbol) return tipo(T);
    const c = fn[0].toUpperCase() + fn.slice(1) + "Arg"; this.anonimos.push(this.clase(c, sinNull(T), "    ")); return c;
  }
  clase(nom, T, t) {
    return `${t}data class ${nom}(` + ck.getPropertiesOfType(T).map((p) => {
      const pt = ck.getTypeOfSymbol(p); const opc = !!(p.flags & ts.SymbolFlags.Optional);
      let k = tipo(pt); if (opc && !k.endsWith("?")) k += "?";
      return `val ${id(p.name)}: ${k}${opc ? " = null" : ""}`;
    }).join(", ") + ")";
  }
}
const contieneJsx = (n) => { let r = false; const v = (x) => { if (ts.isJsxElement(x) || ts.isJsxSelfClosingElement(x) || ts.isJsxFragment(x)) r = true; else ts.forEachChild(x, v); }; v(n); return r; };
const usaReact = (n) => /\buse[A-Z]\w*\(|React\.|createContext|localStorage|window\./.test(n.getText());

export function genera(nombre, archivo) {
  const sf = programa.getSourceFile(archivo); const E = new Emisor(); const tipos = [], cuerpo = [], omit = [], fns = [];
  for (const n of sf.statements) {
    const nom = n.name?.getText() ?? n.declarationList?.declarations[0].name.getText();
    if (!nom || OMITIR.has(nom) || contieneJsx(n) || usaReact(n) || /_COLOR$|_ORDER$/.test(nom)) { if (nom) omit.push(nom); continue; }
    try {
      if (ts.isInterfaceDeclaration(n)) tipos.push(E.clase(nom, ck.getTypeAtLocation(n), "    "));
      else if (ts.isFunctionDeclaration(n)) { cuerpo.push(E.funcion(nom, n, "    ")); fns.push(nom); }
      else if (ts.isVariableStatement(n)) cuerpo.push(E.s(n, "    "));
    } catch (e) { omit.push(`${nom} [${e.message.slice(0, 90)}]`); }
  }
  // `reduce`/`Object.fromEntries` para índices por clave: la app busca en la lista.
  return { kt: `// GENERADO por dec-web/scripts/exportar-calculos.mjs desde ${archivo}. No editar a mano.\n@file:Suppress("unused", "MemberVisibilityCanBePrivate", "RedundantIf", "UNUSED_PARAMETER", "LocalVariableName", "FunctionName")\n\npackage com.decanestesia.dec.calc.generado\n\nimport com.decanestesia.dec.calc.*\n\nobject ${nombre} {\n${[...tipos, ...new Set(E.anonimos), ...cuerpo].join("\n\n")}\n}\n`, omit, fns };
}

// ── Vectores de paridad ─────────────────────────────────────────────────────
// Ejecuta las funciones de la web con entradas reproducibles y guarda el resultado;
// la prueba JVM de Android llama a la función Kotlin equivalente y exige lo mismo.
let semilla = 20261224;
const azar = () => ((semilla = (semilla * 48271) % 2147483647) / 2147483647);
const uno = (l) => l[Math.floor(azar() * l.length)];
const NUMS = [0, 0.21, 0.4, 0.5, 1, 1.7, 2, 2.5, 3, 3.4, 4, 5, 6, 7, 7.2, 7.5, 8, 9.5, 10, 12, 14, 15, 18, 20, 22, 25, 30, 34, 38, 40, 45, 50, 60, 65, 70, 80, 90, 100, 118, 125, 135, 140, 150, 163, 170, 185, 240, 300, 420, 480, 510, 650];
function valor(t, prof = 0) {
  if (esNula(t) && azar() < 0.2) return null;
  const n = sinNull(t);
  if (n.isUnion()) return uno(n.types.map((x) => (x.flags & ts.TypeFlags.BooleanLiteral ? x.intrinsicName === "true" : x.value)));
  if (n.flags & ts.TypeFlags.StringLiteral || n.flags & ts.TypeFlags.NumberLiteral) return n.value;
  if (esNum(n)) return azar() < 0.7 ? uno(NUMS) : Math.round(azar() * 2000) / 10;
  if (esBool(n)) return azar() < 0.5;
  if (esTxt(n)) return azar() < 0.25 ? "" : String(uno(NUMS));
  if (ck.isArrayType(n)) return [0, 1].map(() => valor(ck.getTypeArguments(n)[0], prof + 1));
  if (prof > 4) throw new Error("demasiado anidado");
  const o = {};
  for (const p of ck.getPropertiesOfType(n)) { const pt = ck.getTypeOfSymbol(p); if (p.flags & ts.SymbolFlags.Optional) { const x = azar() < 0.5 ? null : valor(pt, prof + 1); if (x !== null) o[p.name] = x; } else o[p.name] = valor(pt, prof + 1); }
  return o;
}
function vectores(nombre, archivo, fns, porFn) {
  const sf = programa.getSourceFile(archivo);
  const fuente = sf.statements.filter((n) => !ts.isImportDeclaration(n) && !contieneJsx(n) && !usaReact(n)).map((n) => n.getText()).join("\n").replace(/^export /gm, "");
  const js = ts.transpileModule(fuente, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  const m = new Function(js + `\nreturn {${fns.join(",")}};`)();
  const v = [];
  for (const n of sf.statements) {
    if (!ts.isFunctionDeclaration(n) || !fns.includes(n.name.text)) continue;
    for (let i = 0; i < porFn; i++) {
      const args = n.parameters.map((p) => valor(ck.getTypeAtLocation(p)));
      let r; try { r = m[n.name.text](...structuredClone(args)); } catch { continue; }
      if (r === undefined) continue; // mapa sin esa clave: entrada imposible
      if (JSON.stringify(r, (_, x) => (typeof x === "number" && !Number.isFinite(x) ? "∞" : x))?.includes("∞")) continue;
      v.push([nombre, n.name.text, args, r ?? null]);
    }
  }
  return v;
}
if (process.argv[1]?.endsWith("exportar-calculos.mjs")) {
  const [dir, vec] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const todos = [];
  for (const [n, a] of Object.entries(MODULOS)) {
    const g = genera(n, a); fs.writeFileSync(path.join(dir, n + ".kt"), g.kt);
    const v = vec ? vectores(n, a, g.fns, 60) : []; todos.push(...v);
    console.log(n, g.fns.length, "funciones,", v.length, "vectores · omitidos:", g.omit.join(", ").replace(/\s+/g, " "));
  }
  if (vec) fs.writeFileSync(vec, "[\n" + todos.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
}
