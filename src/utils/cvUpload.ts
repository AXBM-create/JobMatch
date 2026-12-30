import { CandidateFormInput } from "../types";

// Limite de Vercel : 4,5 Mo par requête, et l'encodage base64 ajoute un tiers
const MAX_CV_BYTES = 3 * 1024 * 1024;

const CV_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const ERRORS: Record<string, string> = {
  UNSUPPORTED_FILE: "Format non pris en charge. Envoie un CV en PDF ou en Word (.docx).",
  UNREADABLE_CV: "Nous n'avons pas trouvé de parcours dans ce fichier. Essaie un autre fichier ou remplis les champs toi-même.",
  TOO_MANY_REQUESTS: "Trop de CV envoyés en peu de temps. Réessaie dans une heure.",
  TOO_LARGE: "Le fichier dépasse la limite de 3 Mo.",
};

const readAsBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** Lit un CV PDF ou Word. En cas d'échec, l'erreur porte un message affichable. */
export async function parseCvFile(file: File): Promise<CandidateFormInput> {
  const mimeType = CV_MIME_TYPES[file.name.split(".").pop()?.toLowerCase() || ""];
  if (!mimeType) throw new Error(ERRORS.UNSUPPORTED_FILE);
  if (file.size > MAX_CV_BYTES) throw new Error(ERRORS.TOO_LARGE);

  let code = "";
  try {
    const response = await fetch("/api/parse-cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileBase64: await readAsBase64(file), mimeType }),
    });
    const data = await response.json().catch(() => null);
    if (response.ok && data) {
      return {
        fullName: data.fullName || "",
        title: data.title || "",
        email: data.email || "",
        phone: data.phone || "",
        location: data.location || "",
        linkedin: data.linkedin || "",
        website: data.website || "",
        summary: data.summary || "",
        experiences: data.experiences || [],
        education: data.education || [],
        skillsText: (data.skills || []).join(", "),
        languagesText: (data.languages || []).join(", "),
        certificationsText: (data.certifications || []).join(", "),
      };
    }
    code = data?.error || "";
  } catch (error) {
    console.error("CV parsing failed", error);
  }
  throw new Error(ERRORS[code] || "La lecture du CV a échoué. Réessaie ou remplis les champs toi-même.");
}
