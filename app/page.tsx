"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type Theme = "ink" | "teal" | "clay";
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
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  theme: Theme;
  fontScale: number;
  experience: Experience[];
  education: Education[];
  awards: Award[];
};

const storageKey = "resume-builder-data";

const newId = () => crypto.randomUUID();

const sampleResume = (): Resume => ({
  fullName: "Alex Tan",
  headline: "Operations Manager",
  email: "alex.tan@email.com",
  phone: "+60 12-345 6789",
  location: "Kuala Lumpur, Malaysia",
  website: "linkedin.com/in/alextan",
  summary:
    "Process-focused operations professional with 7 years of experience improving service delivery, vendor coordination, and team performance across fast-moving environments.",
  skills: "Operations planning, Stakeholder management, Data analysis, Team leadership, Process improvement",
  theme: "ink",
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

export default function Home() {
  const [resume, setResume] = useState<Resume>(() => sampleResume());
  const [activeSection, setActiveSection] = useState<Section>("profile");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setResume(JSON.parse(stored) as Resume);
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

  const contacts = useMemo(
    () => [resume.email, resume.phone, resume.location, resume.website].filter(Boolean),
    [resume.email, resume.location, resume.phone, resume.website],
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

  return (
    <main className="shell">
      <section className="workspace" aria-label="Resume builder">
        <aside className="editor-panel">
          <div className="topbar">
            <div>
              <p className="eyebrow">Resume Builder</p>
              <h1>Build your resume</h1>
            </div>
            <button className="primary-button" type="button" onClick={() => window.print()}>
              Print / PDF
            </button>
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
          <article
            className={`resume-page theme-${resume.theme}`}
            style={{ "--resume-font-scale": `${resume.fontScale}%` } as React.CSSProperties}
          >
            <header className="resume-header">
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

            {resume.summary && (
              <section className="resume-section">
                <h3>Profile</h3>
                <p>{resume.summary}</p>
              </section>
            )}

            {splitComma(resume.skills).length > 0 && (
              <section className="resume-section">
                <h3>Skills</h3>
                <div className="skill-list">
                  {splitComma(resume.skills).map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </section>
            )}

            {resume.experience.length > 0 && (
              <section className="resume-section">
                <h3>Working Experience</h3>
                {resume.experience.map((item) => (
                  <div className="resume-entry" key={item.id}>
                    <div className="resume-entry-head">
                      <div>
                        <h4>{item.role || "Role"}</h4>
                        <p>
                          {[item.company, item.location].filter(Boolean).join(", ") || "Company"}
                        </p>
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
            )}

            {resume.education.length > 0 && (
              <section className="resume-section">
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
            )}

            {resume.awards.length > 0 && (
              <section className="resume-section">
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
            )}
          </article>
        </section>
      </section>
    </main>
  );
}
