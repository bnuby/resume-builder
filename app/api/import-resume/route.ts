import { NextResponse } from "next/server";
import mammoth from "mammoth";
import pdfParse from "pdf-parse/lib/pdf-parse";

export const runtime = "nodejs";

type ImportedResume = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  nationality: string;
  linkedin: string;
  github: string;
  website: string;
  summary: string;
  skills: string;
  experience: Array<{
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    highlights: string;
  }>;
  education: Array<{
    school: string;
    qualification: string;
    location: string;
    startDate: string;
    endDate: string;
    details: string;
  }>;
  awards: Array<{
    title: string;
    issuer: string;
    year: string;
    details: string;
  }>;
};

const emptyImportedResume: ImportedResume = {
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  nationality: "",
  linkedin: "",
  github: "",
  website: "",
  summary: "",
  skills: "",
  experience: [],
  education: [],
  awards: [],
};

const resumeSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    fullName: { type: "string" },
    headline: { type: "string" },
    email: { type: "string" },
    phone: { type: "string" },
    location: { type: "string" },
    nationality: { type: "string" },
    linkedin: { type: "string" },
    github: { type: "string" },
    website: { type: "string" },
    summary: { type: "string" },
    skills: { type: "string" },
    experience: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          role: { type: "string" },
          company: { type: "string" },
          location: { type: "string" },
          startDate: { type: "string" },
          endDate: { type: "string" },
          highlights: { type: "string" },
        },
        required: ["role", "company", "location", "startDate", "endDate", "highlights"],
      },
    },
    education: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          school: { type: "string" },
          qualification: { type: "string" },
          location: { type: "string" },
          startDate: { type: "string" },
          endDate: { type: "string" },
          details: { type: "string" },
        },
        required: ["school", "qualification", "location", "startDate", "endDate", "details"],
      },
    },
    awards: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          issuer: { type: "string" },
          year: { type: "string" },
          details: { type: "string" },
        },
        required: ["title", "issuer", "year", "details"],
      },
    },
  },
  required: [
    "fullName",
    "headline",
    "email",
    "phone",
    "location",
    "nationality",
    "linkedin",
    "github",
    "website",
    "summary",
    "skills",
    "experience",
    "education",
    "awards",
  ],
};

async function extractTextFromFile(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (file.type === "application/pdf" || name.endsWith(".pdf")) {
    const result = await pdfParse(buffer);
    return result.text;
  }

  if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    name.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  return buffer.toString("utf8");
}

function normalizeImportedResume(value: Partial<ImportedResume>): ImportedResume {
  return {
    ...emptyImportedResume,
    ...value,
    experience: Array.isArray(value.experience) ? value.experience : [],
    education: Array.isArray(value.education) ? value.education : [],
    awards: Array.isArray(value.awards) ? value.awards : [],
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENROUTER_API_KEY in the server environment." }, { status: 500 });
  }

  const formData = await request.formData();
  const pastedText = String(formData.get("resumeText") ?? "").trim();
  const file = formData.get("resumeFile");
  const fileText = file instanceof File && file.size > 0 ? await extractTextFromFile(file) : "";
  const resumeText = [pastedText, fileText].filter(Boolean).join("\n\n").trim();

  if (!resumeText) {
    return NextResponse.json({ error: "Please paste resume text or upload a resume file." }, { status: 400 });
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000",
      "X-Title": process.env.OPENROUTER_APP_NAME ?? "Resume Builder",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Parse resume text into clean structured resume data. Return only valid JSON matching the schema. Use empty strings for missing scalar fields. Convert bullet points into newline-separated highlights. Convert skills into a comma-separated string.",
        },
        {
          role: "user",
          content: resumeText.slice(0, 30000),
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "resume_import",
          strict: true,
          schema: resumeSchema,
        },
      },
      temperature: 0.1,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    return NextResponse.json({ error: "OpenRouter failed to parse the resume.", detail }, { status: response.status });
  }

  const payload = await response.json();
  const content = payload?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    return NextResponse.json({ error: "OpenRouter returned an empty response." }, { status: 502 });
  }

  try {
    return NextResponse.json({ resume: normalizeImportedResume(JSON.parse(content) as Partial<ImportedResume>) });
  } catch {
    return NextResponse.json({ error: "OpenRouter returned invalid JSON.", detail: content }, { status: 502 });
  }
}
