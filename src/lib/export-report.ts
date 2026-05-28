import type { EstimateInput, GeneratedReport } from "../types/estimate";

const exportPalette = {
  paper: "#F6F2EB",
  paperStrong: "#F1ECE3",
  ink: "#121B26",
  inkSoft: "#4F5965",
  line: "#D8D2C7",
  accent: "#8A3B24",
  accentSoft: "#E8D6CA",
  white: "#FFFDFC",
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function buildBaseFilename(input: EstimateInput): string {
  const industry = slugify(input.industry || "client");
  const finding = slugify(input.finding.split(" ").slice(0, 6).join(" "));

  return `cost-of-inaction-${industry}-${finding || "report"}`;
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.style.display = "none";

  document.body.append(link);
  link.click();
  link.remove();

  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

function wrapText(
  text: string,
  maxChars: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
    }

    current = word;
  }

  if (current) {
    lines.push(current);
  }

  return lines;
}

export function exportMarkdown(
  input: EstimateInput,
  report: GeneratedReport,
): void {
  const blob = new Blob([report.markdown], {
    type: "text/markdown;charset=utf-8",
  });

  triggerBlobDownload(blob, `${buildBaseFilename(input)}.md`);
}

export async function exportPdf(
  input: EstimateInput,
  report: GeneratedReport,
): Promise<void> {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({
    unit: "pt",
    format: "a4",
  });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  const baseName = buildBaseFilename(input);

  const addHeader = (headline: string, subline: string) => {
    doc.setFillColor(exportPalette.ink);
    doc.rect(0, 0, pageWidth, 96, "F");

    doc.setTextColor(exportPalette.white);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("COST OF INACTION", margin, 34);

    doc.setFontSize(28);
    const titleLines = doc.splitTextToSize(headline, contentWidth * 0.62);
    doc.text(titleLines, margin, 144);

    doc.setTextColor(exportPalette.inkSoft);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const sublineLines = doc.splitTextToSize(subline, contentWidth * 0.62);
    doc.text(sublineLines, margin, 210);
  };

  const addMetricCard = (
    x: number,
    y: number,
    width: number,
    label: string,
    value: string,
  ) => {
    doc.setDrawColor(exportPalette.line);
    doc.setFillColor(exportPalette.white);
    doc.roundedRect(x, y, width, 58, 12, 12, "FD");
    doc.setTextColor(exportPalette.inkSoft);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(label.toUpperCase(), x + 14, y + 18);
    doc.setTextColor(exportPalette.ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(value, x + 14, y + 40);
  };

  const addSectionHeading = (title: string, y: number) => {
    doc.setTextColor(exportPalette.accent);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(title.toUpperCase(), margin, y);
  };

  const addParagraph = (
    text: string,
    x: number,
    y: number,
    width: number,
    fontSize = 11,
    color = exportPalette.inkSoft,
    lineHeight = 15,
  ) => {
    doc.setTextColor(color);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, width);
    doc.text(lines, x, y);
    return y + lines.length * lineHeight;
  };

  const addBullets = (
    bullets: string[],
    x: number,
    y: number,
    width: number,
  ) => {
    let cursor = y;

    bullets.forEach((bullet) => {
      doc.setFillColor(exportPalette.accent);
      doc.circle(x + 4, cursor - 4, 2.4, "F");
      cursor = addParagraph(bullet, x + 14, cursor, width - 14, 11);
      cursor += 6;
    });

    return cursor;
  };

  const drawTable = (
    rows: Array<[string, string]>,
    startY: number,
  ) => {
    let y = startY;

    rows.forEach(([label, value], index) => {
      const rowHeight = 26;

      if (index % 2 === 0) {
        doc.setFillColor(exportPalette.paperStrong);
        doc.rect(margin, y - 15, contentWidth, rowHeight, "F");
      }

      doc.setTextColor(exportPalette.inkSoft);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(label, margin + 10, y);
      doc.setTextColor(exportPalette.ink);
      doc.setFont("helvetica", "bold");
      doc.text(value, margin + contentWidth - 10, y, { align: "right" });
      y += rowHeight;
    });

    return y;
  };

  doc.setFillColor(exportPalette.paper);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  addHeader(report.summary.headline, report.summary.subline);

  const cardY = 248;
  const gap = 12;
  const cardWidth = (contentWidth - gap) / 2;
  addMetricCard(margin, cardY, cardWidth, "Monthly risk", report.mathRows[6]?.value ?? "");
  addMetricCard(margin + cardWidth + gap, cardY, cardWidth, "Annual risk", report.mathRows[7]?.value ?? "");
  addMetricCard(margin, cardY + 72, cardWidth, "Recommendation", report.recommendation.recommendedAction);
  addMetricCard(margin + cardWidth + gap, cardY + 72, cardWidth, "Priority", report.recommendation.priority);

  let cursorY = 404;
  addSectionHeading("Slide-ready summary", cursorY);
  cursorY = addBullets(report.summary.bullets, margin, cursorY + 22, contentWidth);

  cursorY += 8;
  addSectionHeading("Conclusion", cursorY);
  cursorY = addParagraph(
    report.conclusion,
    margin,
    cursorY + 22,
    contentWidth,
    11,
    exportPalette.ink,
  );

  cursorY += 12;
  doc.setDrawColor(exportPalette.line);
  doc.setFillColor(exportPalette.white);
  doc.roundedRect(margin, cursorY, contentWidth, 108, 16, 16, "FD");
  addSectionHeading("Recommendation overview", cursorY + 22);
  const recommendationRows: Array<[string, string]> = [
    ["Recommended action", report.recommendation.recommendedAction],
    ["Priority / horizon", `${report.recommendation.priority} / ${report.recommendation.timeHorizon}`],
    ["First next step", report.recommendation.firstNextStep],
  ];

  let recY = cursorY + 44;
  recommendationRows.forEach(([label, value]) => {
    doc.setTextColor(exportPalette.inkSoft);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(label.toUpperCase(), margin + 14, recY);
    recY = addParagraph(value, margin + 136, recY, contentWidth - 150, 10.5, exportPalette.ink, 14);
    recY += 4;
  });

  doc.addPage("a4", "portrait");
  doc.setFillColor(exportPalette.paper);
  doc.rect(0, 0, pageWidth, pageHeight, "F");
  doc.setFillColor(exportPalette.ink);
  doc.rect(0, 0, pageWidth, 72, "F");
  doc.setTextColor(exportPalette.white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Appendix", margin, 44);

  let appendixY = 110;
  addSectionHeading("The math", appendixY);
  appendixY = drawTable(
    report.mathRows.map((row) => [row.label, row.value]),
    appendixY + 24,
  );

  appendixY += 18;
  addSectionHeading("The 3-sentence argument", appendixY);
  appendixY = addBullets(report.argument, margin, appendixY + 22, contentWidth);

  appendixY += 10;
  addSectionHeading("Why this recommendation fits", appendixY);
  appendixY = addParagraph(
    report.recommendation.whyThisPathFits,
    margin,
    appendixY + 22,
    contentWidth,
    11,
    exportPalette.ink,
  );

  appendixY += 12;
  addSectionHeading("Assumptions and risks", appendixY);
  addBullets(
    report.recommendation.supportingBullets.slice(0, 3),
    margin,
    appendixY + 22,
    contentWidth,
  );

  doc.save(`${baseName}.pdf`);
}

export async function exportPowerPoint(
  input: EstimateInput,
  report: GeneratedReport,
): Promise<void> {
  const { default: PptxGenJS } = await import("pptxgenjs");

  const pptx = new PptxGenJS();
  const baseName = buildBaseFilename(input);
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "OpenAI Codex";
  pptx.company = "OpenAI";
  pptx.subject = "Cost of inaction executive summary";
  pptx.title = report.summary.headline;

  const slide = pptx.addSlide();
  slide.background = { color: exportPalette.paper.replace("#", "") };

  slide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.92,
    line: { color: exportPalette.ink.replace("#", ""), transparency: 100 },
    fill: { color: exportPalette.ink.replace("#", "") },
  });

  slide.addText("COST OF INACTION", {
    x: 0.55,
    y: 0.28,
    w: 2.5,
    h: 0.18,
    color: exportPalette.white.replace("#", ""),
    fontFace: "Aptos",
    bold: true,
    fontSize: 10,
    margin: 0,
  });

  slide.addText(report.summary.headline, {
    x: 0.55,
    y: 1.2,
    w: 6.4,
    h: 1.2,
    color: exportPalette.ink.replace("#", ""),
    fontFace: "Aptos Display",
    bold: true,
    fontSize: 28,
    fit: "shrink",
    margin: 0,
  });

  slide.addText(report.summary.subline, {
    x: 0.55,
    y: 2.42,
    w: 5.8,
    h: 0.58,
    color: exportPalette.inkSoft.replace("#", ""),
    fontFace: "Aptos",
    fontSize: 12,
    margin: 0,
  });

  const metricCards = [
    ["Monthly risk", report.mathRows[6]?.value ?? ""],
    ["Annual risk", report.mathRows[7]?.value ?? ""],
    ["Recommendation", report.recommendation.recommendedAction],
    ["Priority", report.recommendation.priority],
  ];

  metricCards.forEach(([label, value], index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 7.35 + col * 2.65;
    const y = 1.18 + row * 1.08;

    slide.addShape(pptx.ShapeType.roundRect, {
      x,
      y,
      w: 2.38,
      h: 0.82,
      rectRadius: 0.08,
      line: { color: exportPalette.line.replace("#", ""), pt: 1 },
      fill: { color: exportPalette.white.replace("#", "") },
      shadow: {
        type: "outer",
        color: "A59C92",
        blur: 1,
        angle: 45,
        opacity: 0.08,
      },
    });
    slide.addText(label.toUpperCase(), {
      x: x + 0.15,
      y: y + 0.12,
      w: 2,
      h: 0.16,
      color: exportPalette.inkSoft.replace("#", ""),
      fontFace: "Aptos",
      bold: true,
      fontSize: 8,
      margin: 0,
    });
    slide.addText(value, {
      x: x + 0.15,
      y: y + 0.33,
      w: 2.05,
      h: 0.28,
      color: exportPalette.ink.replace("#", ""),
      fontFace: "Aptos Display",
      bold: true,
      fontSize: 16,
      margin: 0,
      fit: "shrink",
    });
  });

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 0.55,
    y: 3.32,
    w: 6.12,
    h: 3.18,
    rectRadius: 0.1,
    line: { color: exportPalette.line.replace("#", ""), pt: 1 },
    fill: { color: exportPalette.white.replace("#", "") },
  });

  slide.addText("SLIDE-READY SUMMARY", {
    x: 0.8,
    y: 3.6,
    w: 2.6,
    h: 0.16,
    color: exportPalette.accent.replace("#", ""),
    fontFace: "Aptos",
    bold: true,
    fontSize: 8.5,
    margin: 0,
  });

  const summaryLines = report.summary.bullets.flatMap((bullet) =>
    wrapText(bullet, 52).map((line, lineIndex) => ({
      text: `${lineIndex === 0 ? "• " : "  "}${line}`,
      indent: lineIndex === 0 ? 0 : 0.18,
    })),
  );

  slide.addText(
    summaryLines.map((line) => ({
      text: line.text,
      options: {
        breakLine: true,
        bullet: line.text.startsWith("•") ? { indent: 12 } : undefined,
      },
    })),
    {
      x: 0.8,
      y: 3.95,
      w: 5.35,
      h: 2.32,
      color: exportPalette.ink.replace("#", ""),
      fontFace: "Aptos",
      fontSize: 12,
      breakLine: false,
      margin: 0,
      paraSpaceAfter: 8,
      valign: "top",
    },
  );

  slide.addShape(pptx.ShapeType.roundRect, {
    x: 7.35,
    y: 3.32,
    w: 5.43,
    h: 3.18,
    rectRadius: 0.1,
    line: { color: exportPalette.ink.replace("#", ""), pt: 1 },
    fill: { color: exportPalette.ink.replace("#", "") },
  });

  slide.addText("RECOMMENDATION", {
    x: 7.65,
    y: 3.6,
    w: 2.5,
    h: 0.16,
    color: exportPalette.accentSoft.replace("#", ""),
    fontFace: "Aptos",
    bold: true,
    fontSize: 8.5,
    margin: 0,
  });

  slide.addText(report.recommendation.recommendedAction, {
    x: 7.65,
    y: 3.9,
    w: 2.8,
    h: 0.32,
    color: exportPalette.white.replace("#", ""),
    fontFace: "Aptos Display",
    bold: true,
    fontSize: 20,
    margin: 0,
  });

  slide.addText(
    `${report.recommendation.priority} priority · ${report.recommendation.timeHorizon}`,
    {
      x: 7.65,
      y: 4.28,
      w: 3.3,
      h: 0.22,
      color: "D9D3CA",
      fontFace: "Aptos",
      fontSize: 10.5,
      margin: 0,
    },
  );

  slide.addText(report.recommendation.whyThisPathFits, {
    x: 7.65,
    y: 4.68,
    w: 4.65,
    h: 0.7,
    color: exportPalette.white.replace("#", ""),
    fontFace: "Aptos",
    fontSize: 11.5,
    margin: 0,
    fit: "shrink",
    valign: "top",
  });

  slide.addText("First next step", {
    x: 7.65,
    y: 5.58,
    w: 2,
    h: 0.16,
    color: exportPalette.accentSoft.replace("#", ""),
    fontFace: "Aptos",
    bold: true,
    fontSize: 8.5,
    margin: 0,
  });

  slide.addText(report.recommendation.firstNextStep, {
    x: 7.65,
    y: 5.82,
    w: 4.65,
    h: 0.46,
    color: exportPalette.white.replace("#", ""),
    fontFace: "Aptos",
    fontSize: 10.5,
    margin: 0,
    fit: "shrink",
  });

  slide.addText(
    `${input.industry} · ${input.companySize} · ${input.currency}`,
    {
      x: 0.55,
      y: 6.88,
      w: 3,
      h: 0.16,
      color: exportPalette.inkSoft.replace("#", ""),
      fontFace: "Aptos",
      fontSize: 8.5,
      margin: 0,
    },
  );

  slide.addText(report.mathNote, {
    x: 7.35,
    y: 6.84,
    w: 5.43,
    h: 0.2,
    color: exportPalette.inkSoft.replace("#", ""),
    fontFace: "Aptos",
    fontSize: 8.5,
    align: "right",
    margin: 0,
    fit: "shrink",
  });

  await pptx.writeFile({ fileName: `${baseName}.pptx` });
}
