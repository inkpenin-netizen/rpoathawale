import { jsPDF } from "jspdf";
const w = 85.6,
  h = 53.98;
export function printDocument(a4 = false) {
  const pdf = new jsPDF({
    orientation: a4 ? "p" : "l",
    unit: "mm",
    format: a4 ? "a4" : [w, h],
    compress: true,
  });
  return pdf;
}
export function addPrintPair(pdf, pair, i, a4 = false) {
  if (a4 && i && i % 4 === 0) pdf.addPage();
  pair.forEach((p, j) => {
    if (!a4 && (i || j)) pdf.addPage();
    let x = a4 ? 15 + j * 94 : 0,
      y = a4 ? 18 + (i % 4) * 66 : 0;
    pdf.addImage(p, "JPEG", x, y, w, h);
    if (a4) {
      pdf.setLineWidth(0.12);
      for (let sx of [0, 1])
        for (let sy of [0, 1]) {
          let a = x + sx * w,
            b = y + sy * h;
          pdf.line(a + (sx ? 1 : -1), b, a + (sx ? 3 : -3), b);
          pdf.line(a, b + (sy ? 1 : -1), a, b + (sy ? 3 : -3));
        }
    }
  });
}
