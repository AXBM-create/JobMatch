import { ApplicationResult, CandidateFormInput, JobFormInput } from "../types";

export const splitList = (value: string) => value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);

/** Une candidature incomplète ferait planter l'affichage : on l'ignore */
export const isValidApplication = (app: any): app is ApplicationResult =>
  Boolean(app?.id && app?.targetJob?.title && app?.targetJob?.company && app?.resume?.personalInfo && Array.isArray(app?.resume?.experiences) && Array.isArray(app?.resume?.skills) && app?.coverLetter?.recipient && Array.isArray(app?.coverLetter?.paragraphs));

/** Génère le CV et la lettre pour une offre. Lève une erreur si le résultat est inutilisable. */
export async function requestApplication(
  candidate: CandidateFormInput,
  job: JobFormInput,
  options: { language: string; tone: string }
): Promise<ApplicationResult> {
  const { skillsText, languagesText, certificationsText, ...profile } = candidate;
  const response = await fetch("/api/generate-application", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      candidateProfile: {
        ...profile,
        skills: splitList(skillsText),
        languages: splitList(languagesText),
        certifications: splitList(certificationsText),
      },
      jobDetails: job,
      options,
    }),
  });
  if (!response.ok) throw new Error(`Server returned ${response.status}`);

  const application = {
    ...(await response.json()),
    id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    targetJob: {
      title: job.jobTitle,
      company: job.companyName,
      location: job.companyAddress,
      description: job.jobDescription,
      url: job.jobUrl,
    },
    language: options.language,
    tone: options.tone,
  };
  if (!isValidApplication(application)) throw new Error("Incomplete generation response");
  return application;
}
