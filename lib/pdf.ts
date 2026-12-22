import pdfParse from "pdf-parse";

export async function extractPdfText(file: File): Promise<string> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Please upload a PDF file.");
  }

  if (file.size === 0) {
    throw new Error("The selected PDF is empty.");
  }

  if (file.size > 8 * 1024 * 1024) {
    throw new Error("PDFs must be 8 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const parsed = await pdfParse(buffer);
  const text = parsed.text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();

  if (text.length < 40) {
    throw new Error(
      "We couldn't read enough text from this PDF. Try a text-based PDF or paste your resume instead.",
    );
  }

  return text;
}
