import { NextRequest, NextResponse } from "next/server";
import { extractTextFromPdf } from "@/lib/parseResume";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const name = file.name.toLowerCase();

  try {
    if (name.endsWith(".pdf") || file.type === "application/pdf") {
      const buffer = Buffer.from(await file.arrayBuffer());
      const text = await extractTextFromPdf(buffer);
      return NextResponse.json({ text });
    }
    if (name.endsWith(".txt") || file.type === "text/plain") {
      const text = await file.text();
      return NextResponse.json({ text });
    }
    return NextResponse.json(
      { error: "Unsupported file type. Please upload a .txt or .pdf file." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to extract text from file." },
      { status: 500 }
    );
  }
}
