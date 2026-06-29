"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";

type Theme = "ink" | "teal" | "clay";
type TemplateStyle =
  | "modern"
  | "plain"
  | "fusion"
  | "professional"
  | "executive"
  | "slateSidebar"
  | "studio"
  | "spotlight"
  | "cocoaTimeline";
type Section = "profile" | "experience" | "education" | "awards";

type Experience = {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  highlights: string;
};

type Education = {
  id: string;
  school: string;
  qualification: string;
  location: string;
  startDate: string;
  endDate: string;
  details: string;
};

type Award = {
  id: string;
  title: string;
  issuer: string;
  year: string;
  details: string;
};

type Resume = {
  fullName: string;
  photo: string;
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
  theme: Theme;
  template: TemplateStyle;
  fontScale: number;
  experience: Experience[];
  education: Education[];
  awards: Award[];
};

type ImportedResume = Omit<Resume, "photo" | "theme" | "template" | "fontScale" | "experience" | "education" | "awards"> & {
  experience: Array<Omit<Experience, "id">>;
  education: Array<Omit<Education, "id">>;
  awards: Array<Omit<Award, "id">>;
};

const storageKey = "resume-builder-data";

const newId = () => crypto.randomUUID();

const sampleResume = (): Resume => ({
  fullName: "Alex Tan",
  photo: "",
  headline: "Operations Manager",
  email: "alex.tan@email.com",
  phone: "+60 12-345 6789",
  location: "Kuala Lumpur, Malaysia",
  nationality: "Malaysian",
  linkedin: "linkedin.com/in/alextan",
  github: "github.com/alextan",
  website: "alextan.com",
  summary:
    "Process-focused operations professional with 7 years of experience improving service delivery, vendor coordination, and team performance across fast-moving environments.",
  skills: "Operations planning, Stakeholder management, Data analysis, Team leadership, Process improvement",
  theme: "ink",
  template: "modern",
  fontScale: 100,
  experience: [
    {
      id: newId(),
      role: "Operations Manager",
      company: "Northstar Services",
      location: "Kuala Lumpur",
      startDate: "2021",
      endDate: "Present",
      highlights:
        "Reduced monthly fulfillment delays by 28% through revised scheduling workflows.\nLed a 12-person support team across client onboarding and service recovery.\nBuilt KPI dashboards used in weekly leadership reviews.",
    },
    {
      id: newId(),
      role: "Operations Executive",
      company: "MetroLink Group",
      location: "Petaling Jaya",
      startDate: "2018",
      endDate: "2021",
      highlights:
        "Coordinated supplier handoffs for 40+ active client accounts.\nStandardized incident reporting templates across three departments.",
    },
  ],
  education: [
    {
      id: newId(),
      school: "University of Malaya",
      qualification: "Bachelor of Business Administration",
      location: "Kuala Lumpur",
      startDate: "2014",
      endDate: "2018",
      details: "Dean's List, Business Analytics concentration",
    },
  ],
  awards: [
    {
      id: newId(),
      title: "Service Excellence Award",
      issuer: "Northstar Services",
      year: "2024",
      details: "Recognized for improving client response time and satisfaction scores.",
    },
  ],
});

const blankExperience = (): Experience => ({
  id: newId(),
  role: "",
  company: "",
  location: "",
  startDate: "",
  endDate: "",
  highlights: "",
});

const blankEducation = (): Education => ({
  id: newId(),
  school: "",
  qualification: "",
  location: "",
  startDate: "",
  endDate: "",
  details: "",
});

const blankAward = (): Award => ({
  id: newId(),
  title: "",
  issuer: "",
  year: "",
  details: "",
});

const tabs: Array<{ id: Section; label: string }> = [
  { id: "profile", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "awards", label: "Awards" },
];

const themeLabels: Record<Theme, string> = {
  ink: "Ink",
  teal: "Teal",
  clay: "Clay",
};

const templateOptions: Array<{ id: TemplateStyle; label: string }> = [
  { id: "modern", label: "Modern" },
  { id: "plain", label: "Plain" },
  { id: "fusion", label: "Fusion Design" },
  { id: "professional", label: "Professional" },
  { id: "executive", label: "Executive" },
  { id: "slateSidebar", label: "Slate Sidebar" },
  { id: "studio", label: "Studio Panel" },
  { id: "spotlight", label: "Spotlight" },
  { id: "cocoaTimeline", label: "Cocoa Timeline" },
];

function normalizeResume(value: Partial<Resume>): Resume {
  return {
    ...sampleResume(),
    ...value,
    photo: value.photo ?? "",
    nationality: value.nationality ?? "",
    linkedin: value.linkedin ?? "",
    github: value.github ?? "",
    template: value.template ?? "modern",
    experience: value.experience ?? [],
    education: value.education ?? [],
    awards: value.awards ?? [],
  };
}

function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function splitComma(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "YN";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ResumePreview({
  resume,
  contacts,
  template = resume.template,
  isThumbnail = false,
}: {
  resume: Resume;
  contacts: string[];
  template?: TemplateStyle;
  isThumbnail?: boolean;
}) {
  const isSplitTemplate = ["slateSidebar", "studio", "spotlight", "cocoaTimeline"].includes(template);

  const header = (
    <header className="resume-header">
      {resume.photo && (
        <div className="resume-avatar" aria-hidden="true">
          <img alt="" src={resume.photo} />
        </div>
      )}
      <div>
        <h2>{resume.fullName || "Your Name"}</h2>
        <p>{resume.headline || "Professional headline"}</p>
      </div>
      <ul>
        {contacts.map((contact) => (
          <li key={contact}>{contact}</li>
        ))}
      </ul>
    </header>
  );

  const profileSection = resume.summary ? (
    <section className="resume-section section-profile">
      <h3>Profile</h3>
      <p>{resume.summary}</p>
    </section>
  ) : null;

  const skillsSection =
    splitComma(resume.skills).length > 0 ? (
      <section className="resume-section section-skills">
        <h3>Skills</h3>
        <div className="skill-list">
          {splitComma(resume.skills).map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      </section>
    ) : null;

  const experienceSection =
    resume.experience.length > 0 ? (
      <section className="resume-section section-experience">
        <h3>Working Experience</h3>
        {resume.experience.map((item) => (
          <div className="resume-entry" key={item.id}>
            <div className="resume-entry-head">
              <div>
                <h4>{item.role || "Role"}</h4>
                <p>{[item.company, item.location].filter(Boolean).join(", ") || "Company"}</p>
              </div>
              <span>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</span>
            </div>
            {lines(item.highlights).length > 0 && (
              <ul>
                {lines(item.highlights).map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    ) : null;

  const educationSection =
    resume.education.length > 0 ? (
      <section className="resume-section section-education">
        <h3>Education</h3>
        {resume.education.map((item) => (
          <div className="resume-entry" key={item.id}>
            <div className="resume-entry-head">
              <div>
                <h4>{item.qualification || "Qualification"}</h4>
                <p>{[item.school, item.location].filter(Boolean).join(", ") || "School"}</p>
              </div>
              <span>{[item.startDate, item.endDate].filter(Boolean).join(" - ")}</span>
            </div>
            {item.details && <p>{item.details}</p>}
          </div>
        ))}
      </section>
    ) : null;

  const awardsSection =
    resume.awards.length > 0 ? (
      <section className="resume-section section-awards">
        <h3>Awards and Honors</h3>
        {resume.awards.map((item) => (
          <div className="resume-entry compact-entry" key={item.id}>
            <div className="resume-entry-head">
              <div>
                <h4>{item.title || "Award title"}</h4>
                <p>{item.issuer || "Issuer"}</p>
              </div>
              <span>{item.year}</span>
            </div>
            {item.details && <p>{item.details}</p>}
          </div>
        ))}
      </section>
    ) : null;

  return (
    <article
      className={`resume-page theme-${resume.theme} template-${template} ${isThumbnail ? "resume-thumbnail" : ""}`}
      style={{ "--resume-font-scale": `${resume.fontScale}%` } as React.CSSProperties}
    >
      {isSplitTemplate ? (
        <>
          <div className="resume-left-column">
            {header}
            {profileSection}
            {skillsSection}
          </div>
          <div className="resume-right-column">
            {experienceSection}
            {educationSection}
            {awardsSection}
          </div>
        </>
      ) : (
        <>
          {header}
          {profileSection}
          {skillsSection}
          {experienceSection}
          {educationSection}
          {awardsSection}
        </>
      )}
    </article>
  );
}

export default function Home() {
  const resumePreviewRef = useRef<HTMLElement | null>(null);
  const [resume, setResume] = useState<Resume>(() => sampleResume());
  const [activeSection, setActiveSection] = useState<Section>("profile");
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importError, setImportError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setResume(normalizeResume(JSON.parse(stored) as Partial<Resume>));
      } catch {
        localStorage.removeItem(storageKey);
      }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(storageKey, JSON.stringify(resume));
    }
  }, [loaded, resume]);

  useEffect(() => {
    if (!templateModalOpen && !importModalOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTemplateModalOpen(false);
        setImportModalOpen(false);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [importModalOpen, templateModalOpen]);

  const contacts = useMemo(
    () =>
      [
        resume.email,
        resume.phone,
        resume.location,
        resume.nationality,
        resume.linkedin,
        resume.github,
        resume.website,
      ].filter(Boolean),
    [
      resume.email,
      resume.github,
      resume.linkedin,
      resume.location,
      resume.nationality,
      resume.phone,
      resume.website,
    ],
  );

  const updateResume = <Key extends keyof Resume>(key: Key, value: Resume[Key]) => {
    setResume((current) => ({ ...current, [key]: value }));
  };

  const updateCollection = (
    collection: "experience" | "education" | "awards",
    id: string,
    key: string,
    value: string,
  ) => {
    setResume((current) => {
      if (collection === "experience") {
        return {
          ...current,
          experience: current.experience.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
        };
      }

      if (collection === "education") {
        return {
          ...current,
          education: current.education.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
        };
      }

      return {
        ...current,
        awards: current.awards.map((item) => (item.id === id ? { ...item, [key]: value } : item)),
      };
    });
  };

  const removeItem = (collection: "experience" | "education" | "awards", id: string) => {
    setResume((current) => ({
      ...current,
      [collection]: current[collection].filter((item) => item.id !== id),
    }));
  };

  const handleProfileInput =
    (key: keyof Resume) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      updateResume(key, event.target.value as never);
    };

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateResume("photo", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyImportedResume = (importedResume: ImportedResume) => {
    setResume((current) => ({
      ...current,
      ...importedResume,
      photo: current.photo,
      theme: current.theme,
      template: current.template,
      fontScale: current.fontScale,
      experience: importedResume.experience.map((item) => ({ id: newId(), ...item })),
      education: importedResume.education.map((item) => ({ id: newId(), ...item })),
      awards: importedResume.awards.map((item) => ({ id: newId(), ...item })),
    }));
    setActiveSection("profile");
  };

  const handleResumeImport = async () => {
    setImportError("");
    setIsImporting(true);

    try {
      const formData = new FormData();
      formData.append("resumeText", importText);

      if (importFile) {
        formData.append("resumeFile", importFile);
      }

      const response = await fetch("/api/import-resume", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error ?? "Unable to import resume.");
      }

      applyImportedResume(payload.resume as ImportedResume);
      setImportText("");
      setImportFile(null);
      setImportModalOpen(false);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Unable to import resume.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!resumePreviewRef.current) {
      return;
    }

    setIsDownloadingPdf(true);
    const adjustedPageBreaks: Array<{ element: HTMLElement; marginTop: string }> = [];

    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
      const resumeElement = resumePreviewRef.current;
      resumeElement.classList.add("pdf-capture-mode");
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const pdfPageRatio = 297 / 210;
      const pageHeightPx = resumeElement.offsetWidth * pdfPageRatio;
      const pageBreakGap = 18;
      const resumeTop = resumeElement.getBoundingClientRect().top;
      const breakCandidates = Array.from(resumeElement.querySelectorAll<HTMLElement>(".resume-section, .resume-entry"));

      breakCandidates.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const top = rect.top - resumeTop;
        const height = rect.height;

        if (height <= 0 || height >= pageHeightPx - pageBreakGap) {
          return;
        }

        const currentPageBottom = (Math.floor(top / pageHeightPx) + 1) * pageHeightPx;

        if (top > 0 && top + height > currentPageBottom) {
          const computedMarginTop = Number.parseFloat(window.getComputedStyle(element).marginTop);
          const safeMarginTop = Number.isNaN(computedMarginTop) ? 0 : computedMarginTop;
          adjustedPageBreaks.push({ element, marginTop: element.style.marginTop });
          element.style.marginTop = `${safeMarginTop + currentPageBottom - top + pageBreakGap}px`;
        }
      });

      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

      const canvas = await html2canvas(resumeElement, {
        backgroundColor: "#ffffff",
        height: resumeElement.scrollHeight,
        scale: 2,
        useCORS: true,
        windowHeight: resumeElement.scrollHeight,
        windowWidth: 1440,
        width: resumeElement.scrollWidth,
      });
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageCanvasHeight = Math.floor((pageHeight * canvas.width) / pageWidth);
      let sourceY = 0;
      let pageIndex = 0;

      while (sourceY < canvas.height) {
        const sliceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;
        const pageContext = pageCanvas.getContext("2d");

        if (!pageContext) {
          throw new Error("Unable to prepare PDF page.");
        }

        pageContext.fillStyle = "#ffffff";
        pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageContext.drawImage(canvas, 0, sourceY, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

        if (pageIndex !== 0) {
          pdf.addPage();
        }

        const pageImageData = pageCanvas.toDataURL("image/png", 1);
        const pageImageHeight = (sliceHeight * pageWidth) / canvas.width;
        pdf.addImage(pageImageData, "PNG", 0, 0, pageWidth, pageImageHeight);
        sourceY += sliceHeight;
        pageIndex += 1;
      }

      const fileName = `${(resume.fullName || "resume").trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "resume"}.pdf`;
      pdf.save(fileName);
    } finally {
      adjustedPageBreaks.forEach(({ element, marginTop }) => {
        element.style.marginTop = marginTop;
      });
      resumePreviewRef.current?.classList.remove("pdf-capture-mode");
      setIsDownloadingPdf(false);
    }
  };

  return (
    <main className="shell">
      <section className="workspace" aria-label="Resume builder">
        <aside className="editor-panel">
          <div className="topbar">
            <div>
              <p className="eyebrow">Resume Builder</p>
              <h1>Build your resume</h1>
            </div>
            <div className="topbar-actions">
              <button className="secondary-action-button" type="button" onClick={() => setImportModalOpen(true)}>
                Import resume
              </button>
              <button className="secondary-action-button" type="button" onClick={() => window.print()}>
                Print / PDF
              </button>
              <button className="primary-button" disabled={isDownloadingPdf} type="button" onClick={handleDownloadPdf}>
                {isDownloadingPdf ? "Preparing..." : "Download PDF"}
              </button>
            </div>
          </div>

          <div className="tab-list" role="tablist" aria-label="Resume sections">
            {tabs.map((tab) => (
              <button
                aria-selected={activeSection === tab.id}
                className="tab-button"
                key={tab.id}
                onClick={() => setActiveSection(tab.id)}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeSection === "profile" && (
            <div className="form-stack">
              <div className="photo-upload-card">
                <div className="photo-upload-preview">
                  {resume.photo ? <img alt="" src={resume.photo} /> : <span>{initials(resume.fullName)}</span>}
                </div>
                <div className="photo-upload-actions">
                  <label className="photo-upload-button">
                    Upload photo
                    <input accept="image/*" type="file" onChange={handlePhotoUpload} />
                  </label>
                  {resume.photo && (
                    <button type="button" onClick={() => updateResume("photo", "")}>
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
              <div className="field-grid">
                <label>
                  Name
                  <input value={resume.fullName} onChange={handleProfileInput("fullName")} />
                </label>
                <label>
                  Headline
                  <input value={resume.headline} onChange={handleProfileInput("headline")} />
                </label>
                <label>
                  Email
                  <input type="email" value={resume.email} onChange={handleProfileInput("email")} />
                </label>
                <label>
                  Phone
                  <input value={resume.phone} onChange={handleProfileInput("phone")} />
                </label>
                <label>
                  Location
                  <input value={resume.location} onChange={handleProfileInput("location")} />
                </label>
                <label>
                  Nationality
                  <input value={resume.nationality} onChange={handleProfileInput("nationality")} />
                </label>
                <label>
                  LinkedIn
                  <input value={resume.linkedin} onChange={handleProfileInput("linkedin")} />
                </label>
                <label>
                  GitHub
                  <input value={resume.github} onChange={handleProfileInput("github")} />
                </label>
                <label>
                  Website
                  <input value={resume.website} onChange={handleProfileInput("website")} />
                </label>
              </div>
              <label>
                Professional summary
                <textarea rows={5} value={resume.summary} onChange={handleProfileInput("summary")} />
              </label>
              <label>
                Skills
                <textarea rows={3} value={resume.skills} onChange={handleProfileInput("skills")} />
              </label>
              <div className="settings-row">
                <fieldset className="template-fieldset">
                  <legend>Template style</legend>
                  <div className="template-picker-row">
                    <span>{templateOptions.find((template) => template.id === resume.template)?.label}</span>
                    <button className="template-open-button" type="button" onClick={() => setTemplateModalOpen(true)}>
                      View templates
                    </button>
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Accent</legend>
                  <div className="swatches">
                    {(Object.keys(themeLabels) as Theme[]).map((theme) => (
                      <button
                        aria-pressed={resume.theme === theme}
                        className={`swatch swatch-${theme}`}
                        key={theme}
                        onClick={() => updateResume("theme", theme)}
                        title={themeLabels[theme]}
                        type="button"
                      />
                    ))}
                  </div>
                </fieldset>
                <label className="range-field">
                  Text size
                  <input
                    max="112"
                    min="92"
                    type="range"
                    value={resume.fontScale}
                    onChange={(event) => updateResume("fontScale", Number(event.target.value))}
                  />
                </label>
              </div>
            </div>
          )}

          {activeSection === "experience" && (
            <div className="form-stack">
              {resume.experience.map((item, index) => (
                <article className="entry-card" key={item.id}>
                  <div className="entry-head">
                    <h2>Experience {index + 1}</h2>
                    <button type="button" onClick={() => removeItem("experience", item.id)}>
                      Remove
                    </button>
                  </div>
                  <div className="field-grid">
                    <label>
                      Role
                      <input
                        value={item.role}
                        onChange={(event) =>
                          updateCollection("experience", item.id, "role", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Company
                      <input
                        value={item.company}
                        onChange={(event) =>
                          updateCollection(
                            "experience",
                            item.id,
                            "company",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      Location
                      <input
                        value={item.location}
                        onChange={(event) =>
                          updateCollection(
                            "experience",
                            item.id,
                            "location",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      Start
                      <input
                        value={item.startDate}
                        onChange={(event) =>
                          updateCollection(
                            "experience",
                            item.id,
                            "startDate",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      End
                      <input
                        value={item.endDate}
                        onChange={(event) =>
                          updateCollection(
                            "experience",
                            item.id,
                            "endDate",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Highlights
                    <textarea
                      rows={5}
                      value={item.highlights}
                      onChange={(event) =>
                        updateCollection(
                          "experience",
                          item.id,
                          "highlights",
                          event.target.value,
                        )
                      }
                    />
                  </label>
                </article>
              ))}
              <button
                className="secondary-button"
                type="button"
                onClick={() =>
                  setResume((current) => ({
                    ...current,
                    experience: [...current.experience, blankExperience()],
                  }))
                }
              >
                Add experience
              </button>
            </div>
          )}

          {activeSection === "education" && (
            <div className="form-stack">
              {resume.education.map((item, index) => (
                <article className="entry-card" key={item.id}>
                  <div className="entry-head">
                    <h2>Education {index + 1}</h2>
                    <button type="button" onClick={() => removeItem("education", item.id)}>
                      Remove
                    </button>
                  </div>
                  <div className="field-grid">
                    <label>
                      School
                      <input
                        value={item.school}
                        onChange={(event) =>
                          updateCollection("education", item.id, "school", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Qualification
                      <input
                        value={item.qualification}
                        onChange={(event) =>
                          updateCollection(
                            "education",
                            item.id,
                            "qualification",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      Location
                      <input
                        value={item.location}
                        onChange={(event) =>
                          updateCollection(
                            "education",
                            item.id,
                            "location",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      Start
                      <input
                        value={item.startDate}
                        onChange={(event) =>
                          updateCollection(
                            "education",
                            item.id,
                            "startDate",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                    <label>
                      End
                      <input
                        value={item.endDate}
                        onChange={(event) =>
                          updateCollection(
                            "education",
                            item.id,
                            "endDate",
                            event.target.value,
                          )
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Details
                    <textarea
                      rows={4}
                      value={item.details}
                      onChange={(event) =>
                        updateCollection("education", item.id, "details", event.target.value)
                      }
                    />
                  </label>
                </article>
              ))}
              <button
                className="secondary-button"
                type="button"
                onClick={() =>
                  setResume((current) => ({
                    ...current,
                    education: [...current.education, blankEducation()],
                  }))
                }
              >
                Add education
              </button>
            </div>
          )}

          {activeSection === "awards" && (
            <div className="form-stack">
              {resume.awards.map((item, index) => (
                <article className="entry-card" key={item.id}>
                  <div className="entry-head">
                    <h2>Award {index + 1}</h2>
                    <button type="button" onClick={() => removeItem("awards", item.id)}>
                      Remove
                    </button>
                  </div>
                  <div className="field-grid">
                    <label>
                      Title
                      <input
                        value={item.title}
                        onChange={(event) =>
                          updateCollection("awards", item.id, "title", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Issuer
                      <input
                        value={item.issuer}
                        onChange={(event) =>
                          updateCollection("awards", item.id, "issuer", event.target.value)
                        }
                      />
                    </label>
                    <label>
                      Year
                      <input
                        value={item.year}
                        onChange={(event) =>
                          updateCollection("awards", item.id, "year", event.target.value)
                        }
                      />
                    </label>
                  </div>
                  <label>
                    Details
                    <textarea
                      rows={4}
                      value={item.details}
                      onChange={(event) =>
                        updateCollection("awards", item.id, "details", event.target.value)
                      }
                    />
                  </label>
                </article>
              ))}
              <button
                className="secondary-button"
                type="button"
                onClick={() =>
                  setResume((current) => ({
                    ...current,
                    awards: [...current.awards, blankAward()],
                  }))
                }
              >
                Add award
              </button>
            </div>
          )}
        </aside>

        <section className="preview-panel" aria-label="Resume preview">
          <div ref={(element) => { resumePreviewRef.current = element?.querySelector(".resume-page") ?? null; }}>
            <ResumePreview contacts={contacts} resume={resume} />
          </div>
        </section>
      </section>

      {templateModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setTemplateModalOpen(false)}>
          <section
            aria-label="Choose resume template"
            aria-modal="true"
            className="template-modal"
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="modal-head">
              <div>
                <p className="eyebrow">Template Style</p>
                <h2>Choose a design</h2>
              </div>
              <button className="modal-close-button" type="button" onClick={() => setTemplateModalOpen(false)}>
                Close
              </button>
            </div>

            <div className="template-preview-grid">
              {templateOptions.map((template) => (
                <button
                  aria-pressed={resume.template === template.id}
                  className="template-preview-option"
                  key={template.id}
                  onClick={() => {
                    updateResume("template", template.id);
                    setTemplateModalOpen(false);
                  }}
                  type="button"
                >
                  <span className="template-preview-label">{template.label}</span>
                  <div className="template-preview-frame">
                    <ResumePreview contacts={contacts} isThumbnail resume={resume} template={template.id} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {importModalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setImportModalOpen(false)}>
          <section
            aria-label="Import resume"
            aria-modal="true"
            className="import-modal"
            onMouseDown={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="modal-head">
              <div>
                <p className="eyebrow">OpenRouter Import</p>
                <h2>Parse an existing resume</h2>
              </div>
              <button className="modal-close-button" type="button" onClick={() => setImportModalOpen(false)}>
                Close
              </button>
            </div>

            <div className="import-stack">
              <label>
                Resume file
                <input
                  accept=".txt,.md,.pdf,.docx,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  type="file"
                  onChange={(event) => setImportFile(event.target.files?.[0] ?? null)}
                />
              </label>
              <label>
                Resume text
                <textarea
                  rows={10}
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                  placeholder="Paste resume text here, or upload a TXT, PDF, or DOCX file."
                />
              </label>
              {importError && <p className="import-error">{importError}</p>}
              <button
                className="primary-button import-submit-button"
                disabled={isImporting}
                type="button"
                onClick={handleResumeImport}
              >
                {isImporting ? "Parsing..." : "Parse and fill form"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
