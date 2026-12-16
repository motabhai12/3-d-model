const encoder = new TextEncoder();

export function sanitizePdfText(value) {
  return String(value ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00d7/g, "x")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pdfString(value) {
  const clean = sanitizePdfText(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
  return `(${clean})`;
}

export function dataUrlToUint8Array(dataUrl) {
  const comma = dataUrl.indexOf(",");
  if (comma === -1) throw new Error("Invalid data URL");
  const base64 = dataUrl.slice(comma + 1);
  if (typeof atob === "function") {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  return new Uint8Array(Buffer.from(base64, "base64"));
}

export function getJpegDimensions(jpegBytes) {
  if (!jpegBytes || jpegBytes.length < 4 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    throw new Error("Expected valid JPEG bytes starting with 0xFFD8");
  }
  let offset = 2;
  while (offset + 8 < jpegBytes.length) {
    if (jpegBytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = jpegBytes[offset + 1];
    // Skip padding 0xFF bytes and standalone markers (RST/TEM/EOI)
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0xd9 || marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const segLen = (jpegBytes[offset + 2] << 8) | jpegBytes[offset + 3];
    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isSof && offset + 8 < jpegBytes.length) {
      const height = (jpegBytes[offset + 5] << 8) | jpegBytes[offset + 6];
      const width = (jpegBytes[offset + 7] << 8) | jpegBytes[offset + 8];
      return { width, height };
    }
    if (segLen < 2) break;
    offset += 2 + segLen;
  }
  return { width: 1280, height: 720 };
}

function wrapText(text, maxChars) {
  const words = sanitizePdfText(text).split(" ").filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatNum(n) {
  if (n == null || Number.isNaN(Number(n))) return "-";
  return Number(n).toLocaleString("en-US");
}

function formatDimsLine(stats, unit) {
  if (!stats?.boundsMm) return "Inspect in 3D viewer";
  const u = unit || "mm";
  const scale = u === "m" ? 0.001 : u === "cm" ? 0.1 : 1;
  const digits = u === "m" ? 2 : 0;
  const w = (stats.boundsMm.w * scale).toFixed(digits);
  const d = (stats.boundsMm.d * scale).toFixed(digits);
  const h = (stats.boundsMm.h * scale).toFixed(digits);
  return `${w} x ${d} x ${h} ${u}`;
}

/**
 * Generates an A4 landscape technical dossier PDF (PDF 1.4) with an embedded
 * JPEG render and model specification table. Zero external dependencies.
 */
export function buildModelPdf({
  id = "model",
  title = "3D Model",
  category = "3D Asset",
  description = "",
  unit = "mm",
  stats = null,
  jpegBytes = null,
  sourceUrl = "",
}) {
  // A4 Landscape in PDF points (1 pt = 1/72 in): 842 x 595
  const W = 842;
  const H = 595;

  let imgDims = null;
  if (jpegBytes && jpegBytes.length > 4) {
    imgDims = getJpegDimensions(jpegBytes);
  }

  const cmds = [];
  // Page background (clean warm off-white sheet)
  cmds.push("0.968 0.973 0.984 rg");
  cmds.push(`0 0 ${W} ${H} re f`);

  // Header bar
  cmds.push("0.071 0.086 0.125 rg");
  cmds.push(`0 ${H - 72} ${W} 72 re f`);

  // Accent stripe
  cmds.push("0.412 0.651 1.000 rg");
  cmds.push(`0 ${H - 75} ${W} 3 re f`);

  // Header typography
  cmds.push("BT");
  cmds.push("/F2 19 Tf 1 1 1 rg");
  cmds.push(`36 ${H - 36} Td ${pdfString(title)} Tj`);
  cmds.push("ET");

  cmds.push("BT");
  cmds.push("/F1 9.5 Tf 0.62 0.72 0.88 rg");
  cmds.push(`36 ${H - 55} Td ${pdfString(`${category}  |  Unit: ${unit}  |  3D Studio Technical Dossier`)} Tj`);
  cmds.push("ET");

  cmds.push("BT");
  cmds.push("/F2 9 Tf 0.412 0.651 1.000 rg");
  cmds.push(`640 ${H - 36} Td ${pdfString("3D STUDIO PORTFOLIO")} Tj`);
  cmds.push("ET");

  cmds.push("BT");
  cmds.push("/F1 8.5 Tf 0.62 0.72 0.88 rg");
  cmds.push(`640 ${H - 52} Td ${pdfString("PDF + Omniverse USDZ + CAD")} Tj`);
  cmds.push("ET");

  // Left viewport card
  const cardX = 36;
  const cardY = 66;
  const cardW = 504;
  const cardH = 426;

  cmds.push("1 1 1 rg 0.84 0.87 0.92 RG 1 w");
  cmds.push(`${cardX} ${cardY} ${cardW} ${cardH} re B`);

  if (imgDims) {
    const pad = 10;
    const maxW = cardW - pad * 2;
    const maxH = cardH - pad * 2;
    const aspect = imgDims.width / imgDims.height;
    let drawW = maxW;
    let drawH = drawW / aspect;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * aspect;
    }
    const drawX = cardX + (cardW - drawW) / 2;
    const drawY = cardY + (cardH - drawH) / 2;

    cmds.push("0.04 0.05 0.08 rg");
    cmds.push(`${cardX + pad} ${cardY + pad} ${maxW} ${maxH} re f`);
    cmds.push("q");
    cmds.push(`${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${drawX.toFixed(2)} ${drawY.toFixed(2)} cm`);
    cmds.push("/Im1 Do");
    cmds.push("Q");
  }

  // Right spec card
  const specX = 558;
  const specY = 66;
  const specW = 248;
  const specH = 426;

  cmds.push("1 1 1 rg 0.84 0.87 0.92 RG 1 w");
  cmds.push(`${specX} ${specY} ${specW} ${specH} re B`);

  // Spec card heading
  cmds.push("0.93 0.95 0.98 rg");
  cmds.push(`${specX + 1} ${specY + specH - 34} ${specW - 2} 33 re f`);

  cmds.push("BT /F2 10.5 Tf 0.09 0.12 0.18 rg");
  cmds.push(`${specX + 14} ${specY + specH - 22} Td ${pdfString("MODEL SPECIFICATIONS")} Tj ET`);

  const rows = [
    ["Asset ID", id],
    ["Category", category],
    ["Parts", stats ? formatNum(stats.partCount) : "Mesh Scene"],
    ["Triangles", stats ? formatNum(stats.tris) : "glTF Mesh"],
    ["Mesh Integrity", stats ? (stats.watertight ? "Verified Watertight" : "Check") : "Render Ready"],
    ["Dimensions", formatDimsLine(stats, unit)],
  ];

  let rowY = specY + specH - 58;
  for (const [label, val] of rows) {
    cmds.push("BT /F1 8.5 Tf 0.42 0.48 0.58 rg");
    cmds.push(`${specX + 14} ${rowY} Td ${pdfString(label)} Tj ET`);

    cmds.push("BT /F2 9 Tf 0.10 0.13 0.20 rg");
    cmds.push(`${specX + 100} ${rowY} Td ${pdfString(val)} Tj ET`);

    cmds.push("0.90 0.92 0.95 RG 0.6 w");
    cmds.push(`${specX + 14} ${rowY - 8} m ${specX + specW - 14} ${rowY - 8} l S`);
    rowY -= 24;
  }

  // Overview section
  rowY -= 8;
  cmds.push("BT /F2 9.5 Tf 0.10 0.13 0.20 rg");
  cmds.push(`${specX + 14} ${rowY} Td ${pdfString("OVERVIEW")} Tj ET`);
  rowY -= 15;

  const descLines = wrapText(
    description || "Interactive 3D architectural and product asset exported for realtime WebGL, NVIDIA Omniverse, and CAD workflows.",
    42
  ).slice(0, 6);

  for (const line of descLines) {
    cmds.push("BT /F1 8.5 Tf 0.24 0.29 0.38 rg");
    cmds.push(`${specX + 14} ${rowY} Td ${pdfString(line)} Tj ET`);
    rowY -= 12.5;
  }

  // Omniverse & Universal Formats box
  const boxY = specY + 14;
  const boxH = 104;
  cmds.push("0.94 0.96 1.00 rg 0.72 0.81 0.96 RG 0.8 w");
  cmds.push(`${specX + 12} ${boxY} ${specW - 24} ${boxH} re B`);

  cmds.push("BT /F2 9 Tf 0.12 0.26 0.54 rg");
  cmds.push(`${specX + 22} ${boxY + boxH - 18} Td ${pdfString("OMNIVERSE & UNIVERSAL EXPORT")} Tj ET`);

  const compatLines = [
    ".USDZ - NVIDIA Omniverse, Apple AR",
    ".GLB  - Blender, Unreal, Three.js Web",
    ".OBJ  - Omniverse, Maya, 3ds Max",
    ".STL / .3MF - 3D Print & Mesh Slicers",
    ".STEP - CAD / Engineering (Sculta)",
    ".PDF / .WEBM - Dossier & Video Tour",
  ];
  let cy = boxY + boxH - 34;
  for (const cLine of compatLines) {
    cmds.push("BT /F1 7.8 Tf 0.18 0.24 0.34 rg");
    cmds.push(`${specX + 22} ${cy} Td ${pdfString(cLine)} Tj ET`);
    cy -= 12.5;
  }

  // Footer
  cmds.push("0.84 0.87 0.92 RG 0.8 w");
  cmds.push(`36 46 m ${W - 36} 46 l S`);
  const stamp = new Date().toISOString().slice(0, 10);
  const leftFoot = sourceUrl ? `Source: ${sourceUrl}` : `Model: ${id}`;
  cmds.push("BT /F1 8 Tf 0.42 0.48 0.58 rg");
  cmds.push(`36 28 Td ${pdfString(leftFoot.slice(0, 88))} Tj ET`);
  cmds.push("BT /F1 8 Tf 0.42 0.48 0.58 rg");
  cmds.push(`648 28 Td ${pdfString(`Generated ${stamp}  |  Page 1 of 1`)} Tj ET`);

  const contentBytes = encoder.encode(cmds.join("\n"));

  // Assemble PDF objects
  // 1: Catalog, 2: Pages, 3: Page, 4: Font Regular, 5: Font Bold, 6: Content Stream, [7: Image XObject]
  const pageResources = imgDims
    ? "<< /Font << /F1 4 0 R /F2 5 0 R >> /XObject << /Im1 7 0 R >> >>"
    : "<< /Font << /F1 4 0 R /F2 5 0 R >> >>";

  const chunks = [];
  const offsets = [0]; // object 0 has offset 0 in xref
  let totalLen = 0;

  const pushBytes = (u8) => {
    chunks.push(u8);
    totalLen += u8.byteLength;
  };
  const pushStr = (str) => pushBytes(encoder.encode(str));

  pushStr("%PDF-1.4\n");
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const startObj = (num, bodyStr) => {
    offsets[num] = totalLen;
    pushStr(`${num} 0 obj\n${bodyStr}\nendobj\n`);
  };

  startObj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  startObj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  startObj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${pageResources} /Contents 6 0 R >>`
  );
  startObj(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  startObj(5, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  offsets[6] = totalLen;
  pushStr(`6 0 obj\n<< /Length ${contentBytes.byteLength} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr("\nendstream\nendobj\n");

  let objCount = 7;
  if (imgDims && jpegBytes) {
    offsets[7] = totalLen;
    pushStr(
      `7 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgDims.width} /Height ${imgDims.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr("\nendstream\nendobj\n");
    objCount = 8;
  }

  const xrefOffset = totalLen;
  let xref = `xref\n0 ${objCount}\n0000000000 65535 f \n`;
  for (let i = 1; i < objCount; i++) {
    xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  pushStr(xref);
  pushStr(
    `trailer\n<< /Size ${objCount} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.byteLength;
  }
  return out;
}
