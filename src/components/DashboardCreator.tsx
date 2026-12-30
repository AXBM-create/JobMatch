/**
 * @file DashboardCreator.tsx
 * @description ÉCRAN 2 : Onboarding / Upload en 2 étapes progressives
 * 
 * Choix Techniques & SEO :
 * - Progressive Disclosure (Étape 1/2 -> Étape 2/2) : Réduit la charge cognitive et améliore le taux de conversion.
 * - Accessibilité : Formulaires balisés avec labels HTML, attributs for/id stricts, zones de drag & drop avec retours visuels clairs.
 * - Offre : le candidat colle le texte de l'annonce (les sites d'emploi bloquent la lecture automatique des liens).
 * - CV : le PDF/DOCX est lu par /api/parse-cv, puis le candidat vérifie et corrige les informations extraites.
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Briefcase,
  User,
  FileText,
  Building,
  ArrowRight,
  ArrowLeft,
  UploadCloud,
  CheckCircle2,
  Sliders,
  Check,
  AlertCircle,
  FileCheck,
  Link2,
  Globe,
  RefreshCw,
  Zap,
  MapPin,
  Trash2
} from "lucide-react";
import { CandidateFormInput, JobFormInput, UserProfile, GenerationDraft, ExperienceItem, EducationItem } from "../types";
import { useLanguage } from "../i18n/LanguageContext";
import { Breadcrumbs } from "./Breadcrumbs";

const EMPTY_CANDIDATE: CandidateFormInput = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  website: "",
  summary: "",
  experiences: [],
  education: [],
  skillsText: "",
  languagesText: "",
  certificationsText: "",
};

const EMPTY_JOB: JobFormInput = {
  jobTitle: "",
  companyName: "",
  companyAddress: "",
  hiringManagerName: "",
  jobDescription: "",
  jobUrl: "",
};

const MIN_JOB_DESCRIPTION = 80;
// Limite de Vercel : 4,5 Mo par requête, et l'encodage base64 ajoute un tiers
const MAX_CV_BYTES = 3 * 1024 * 1024;

const CV_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const PARSE_ERRORS: Record<string, string> = {
  UNSUPPORTED_FILE: "Format non pris en charge. Envoie un CV en PDF ou en Word (.docx).",
  UNREADABLE_CV: "Nous n'avons pas trouvé de parcours dans ce fichier. Essaie un autre fichier ou remplis les champs ci-dessous.",
  TOO_LARGE: "Le fichier dépasse la limite de 3 Mo.",
};

const readAsBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const inputClass =
  "w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-[#1F2937] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1A3A5C]";
const labelClass = "block text-[11px] font-semibold text-slate-500 mb-1";

interface DashboardCreatorProps {
  onGenerate: (candidate: CandidateFormInput, job: JobFormInput, options: { language: string; tone: string }, upload: GenerationDraft["upload"]) => void;
  /** Renseigné quand la dernière génération a échoué : restaure la saisie et affiche l'erreur */
  failedDraft?: GenerationDraft | null;
  isLoading: boolean;
  onQuickViewSample: () => void;
  userProfile?: UserProfile | null;
  onOpenPricing?: () => void;
  isFreeTrialUsed?: boolean;
  onOpenPaywall?: () => void;
}

export const DashboardCreator: React.FC<DashboardCreatorProps> = ({
  onGenerate,
  failedDraft,
  isLoading,
  onQuickViewSample,
  userProfile,
  onOpenPricing,
  isFreeTrialUsed,
  onOpenPaywall,
}) => {
  const { t, language: uiLang } = useLanguage();

  const isPaidUser = userProfile?.plan === "pro" || userProfile?.plan === "executive";
  const freeUsedEffective = isPaidUser
    ? false
    : (isFreeTrialUsed ?? (typeof window !== "undefined" && localStorage.getItem("jobmatch_free_cv_used") === "true"));
  
  // Multi-step onboarding state: Step 1 (Job offer URL/Details) -> Step 2 (CV Upload & Options)
  const [currentStep, setCurrentStep] = useState<1 | 2>(failedDraft ? 2 : 1);

  const [language, setLanguage] = useState<string>(failedDraft?.options.language || uiLang || "fr");
  const [tone, setTone] = useState<string>(failedDraft?.options.tone || "Professionnel & Axé Résultats");

  // Keep draft generation language in sync with UI language on switch
  const previousUiLang = useRef(uiLang);
  useEffect(() => {
    if (uiLang && uiLang !== previousUiLang.current) {
      previousUiLang.current = uiLang;
      setLanguage(uiLang);
    }
  }, [uiLang]);

  // CV Parsing / Upload state
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(failedDraft ? failedDraft.upload.name : null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(failedDraft ? failedDraft.upload.size : null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const parseRequestRef = useRef(0);

  // Aucune donnée d'exemple : tout vient du candidat
  const [urlError, setUrlError] = useState<string | null>(null);
  const [candidate, setCandidate] = useState<CandidateFormInput>(failedDraft?.candidate ?? EMPTY_CANDIDATE);
  const [job, setJob] = useState<JobFormInput>(failedDraft?.job ?? EMPTY_JOB);

  const setField = (field: keyof CandidateFormInput, value: string) =>
    setCandidate((prev) => ({ ...prev, [field]: value }));

  const updateExperience = (index: number, patch: Partial<ExperienceItem>) =>
    setCandidate((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e, i) => (i === index ? { ...e, ...patch } : e)),
    }));

  const updateEducation = (index: number, patch: Partial<EducationItem>) =>
    setCandidate((prev) => ({
      ...prev,
      education: prev.education.map((e, i) => (i === index ? { ...e, ...patch } : e)),
    }));

  // Drag & drop file handler
  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
      e.target.value = ""; // permet de renvoyer le même fichier
    }
  };

  const processSelectedFile = async (file: File) => {
    const requestId = ++parseRequestRef.current;
    setParseError(null);
    setFormError(null);
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setIsParsing(false);

    const mimeType = CV_MIME_TYPES[file.name.split(".").pop()?.toLowerCase() || ""];
    if (!mimeType) return setParseError(PARSE_ERRORS.UNSUPPORTED_FILE);
    if (file.size > MAX_CV_BYTES) return setParseError(PARSE_ERRORS.TOO_LARGE);

    setIsParsing(true);
    try {
      const response = await fetch("/api/parse-cv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileBase64: await readAsBase64(file), mimeType }),
      });
      const data = await response.json().catch(() => null);
      if (requestId !== parseRequestRef.current) return; // un autre fichier a été choisi entre-temps
      if (!response.ok || !data) throw new Error(data?.error || "PARSING_FAILED");

      setCandidate({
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
      });
      setUploadedFileName(file.name);
      setUploadedFileSize(`${Math.max(1, Math.round(file.size / 1024))} Ko`);
    } catch (error: any) {
      if (requestId !== parseRequestRef.current) return;
      console.error("CV parsing failed", error);
      setParseError(PARSE_ERRORS[error?.message] || "La lecture du CV a échoué. Réessaie ou remplis les champs ci-dessous.");
    } finally {
      if (requestId === parseRequestRef.current) setIsParsing(false);
    }
  };

  const handleNextStep = () => {
    if (!job.jobTitle.trim() || !job.companyName.trim()) {
      setUrlError("Veuillez indiquer le titre du poste et le nom de l'entreprise.");
      return;
    }
    if (job.jobDescription.trim().length < MIN_JOB_DESCRIPTION) {
      setUrlError("Colle le texte de l'annonce : c'est lui que l'IA compare à ton CV.");
      return;
    }
    setUrlError(null);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (freeUsedEffective) {
      if (onOpenPaywall) {
        onOpenPaywall();
      } else if (onOpenPricing) {
        onOpenPricing();
      }
      return;
    }
    const experiences = candidate.experiences.filter((x) => x.role.trim() || x.company.trim());
    const education = candidate.education.filter((x) => x.degree.trim() || x.school.trim());
    if (!candidate.fullName.trim() || experiences.length + education.length === 0) {
      setFormError("Envoie ton CV ou indique au moins ton nom et une expérience ou une formation.");
      return;
    }
    setFormError(null);
    onGenerate({ ...candidate, experiences, education }, job, { language, tone }, { name: uploadedFileName, size: uploadedFileSize });
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Breadcrumbs with Schema.org JSON-LD */}
      <Breadcrumbs
        items={[
          { name: "Accueil", url: "/" },
          { name: "Générateur ATS", url: "/onboarding" },
        ]}
        className="mb-6 px-0 py-0"
      />

      {failedDraft && (
        <div
          role="alert"
          id="generation-error"
          className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t("generation_error_title")}</p>
            <p className="mt-0.5">{t(freeUsedEffective || isPaidUser ? "generation_error_desc" : "generation_error_desc_trial")}</p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BARRE DE PROGRESSION EN HAUT (1/2 -> 2/2) */}
      {/* ========================================================================= */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-2.5">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              currentStep === 1 ? "bg-[#1A3A5C] text-white" : "bg-emerald-600 text-white"
            }`}>
              {currentStep > 1 ? "✓" : "1"}
            </span>
            <span className={currentStep === 1 ? "text-[#1A3A5C] font-bold" : "text-slate-500"}>
              Étape 1 : L'offre d'emploi
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              currentStep === 2 ? "bg-[#1A3A5C] text-white" : "bg-slate-200 text-slate-600"
            }`}>
              2
            </span>
            <span className={currentStep === 2 ? "text-[#1A3A5C] font-bold" : "text-slate-400"}>
              Étape 2 : Ton CV & Options
            </span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1A3A5C] transition-all duration-300 rounded-full"
            style={{ width: currentStep === 1 ? "50%" : "100%" }}
          />
        </div>
      </div>

      {/* Main Container Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 sm:p-9">
        
        {/* ========================================================================= */}
        {/* ÉTAPE 1 SUR 2 : L'OFFRE D'EMPLOI & URL INPUT */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 uppercase tracking-wide">
                  Étape 1 sur 2
                </span>
                {!isPaidUser && (
                  freeUsedEffective ? (
                    <button
                      type="button"
                      onClick={onOpenPaywall || onOpenPricing}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <span>🔒 Limite gratuite atteinte</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span>🎁 1 essai gratuit disponible</span>
                    </span>
                  )
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A3A5C] mt-2 mb-2">
                Colle l'offre d'emploi cible
              </h1>
              <p className="text-sm text-[#6B7280]">
                L'IA analyse le texte de l'annonce pour extraire les mots-clés, les compétences recherchées et le ton de l'entreprise.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/90 mb-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="job-title-edit" className={labelClass}>Poste visé *</label>
                  <input
                    id="job-title-edit"
                    type="text"
                    value={job.jobTitle}
                    onChange={(e) => setJob(prev => ({ ...prev, jobTitle: e.target.value }))}
                    placeholder="Ex. : Responsable marketing"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="company-name-edit" className={labelClass}>Entreprise *</label>
                  <input
                    id="company-name-edit"
                    type="text"
                    value={job.companyName}
                    onChange={(e) => setJob(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Nom de l'entreprise"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="job-desc-edit" className={labelClass}>Texte de l'annonce *</label>
                <textarea
                  id="job-desc-edit"
                  rows={9}
                  value={job.jobDescription}
                  onChange={(e) => setJob(prev => ({ ...prev, jobDescription: e.target.value }))}
                  placeholder="Copie l'annonce complète (missions, profil recherché...) et colle-la ici."
                  className={`${inputClass} leading-relaxed`}
                />
              </div>

              <div>
                <label htmlFor="job-url-input" className={labelClass}>Lien de l'annonce (facultatif)</label>
                <div className="relative">
                  <Link2 className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
                  <input
                    id="job-url-input"
                    type="url"
                    value={job.jobUrl}
                    onChange={(e) => setJob(prev => ({ ...prev, jobUrl: e.target.value }))}
                    placeholder="https://..."
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Gardé pour retrouver l'annonce. Le lien n'est pas lu automatiquement.
                </p>
              </div>

              {urlError && (
                <p role="alert" className="text-xs font-medium text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{urlError}</span>
                </p>
              )}
            </div>

            {/* Bouton Continuer vers Étape 2 */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onQuickViewSample}
                className="text-xs font-semibold text-slate-500 hover:text-[#1A3A5C] transition-colors cursor-pointer"
              >
                Voir un résultat type d'abord
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                className="px-6 py-3 bg-[#1A3A5C] hover:bg-[#132B45] text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer active:scale-98"
              >
                <span>Continuer vers l'upload du CV</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ÉTAPE 2 SUR 2 : UPLOAD DU CV & OPTIONS DE GÉNÉRATION */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 uppercase tracking-wide">
                Étape 2 sur 2
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A3A5C] mt-2 mb-2">
                Upload ton CV actuel
              </h2>
              <p className="text-sm text-[#6B7280]">
                Glisse ton CV existant ou sélectionne un fichier pour que l'IA adapte ton expérience à l'offre.
              </p>
            </div>

            {/* Zone de Drag & Drop Visuelle */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all mb-6 ${
                isDragging
                  ? "border-emerald-500 bg-emerald-50/50"
                  : uploadedFileName
                  ? "border-slate-300 bg-slate-50/60 hover:bg-slate-100/50"
                  : "border-slate-300 bg-slate-50 hover:bg-slate-100/70"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileChange}
                className="hidden"
                id="cv-file-upload-input"
              />

              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1A3A5C] mx-auto flex items-center justify-center mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>

              <h3 className="text-sm sm:text-base font-bold text-[#1A3A5C] mb-1">
                Glisse ton CV ici ou clique pour parcourir
              </h3>
              <p className="text-xs text-[#6B7280] mb-3">
                Formats acceptés : PDF, Word (.docx) — Max 3 Mo
              </p>

              {isParsing && (
                <p role="status" className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A3A5C]">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Lecture de ton CV en cours...</span>
                </p>
              )}
              {parseError && (
                <p role="alert" className="text-xs font-medium text-red-600">{parseError}</p>
              )}

              {/* Aperçu du Fichier Uploadé */}
              {uploadedFileName && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#1F2937] shadow-2xs">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold">{uploadedFileName}</span>
                  {uploadedFileSize && <span className="text-slate-400">({uploadedFileSize})</span>}
                  <span className="text-emerald-700 font-medium ml-1">✓ Lu</span>
                </div>
              )}
            </div>

            {/* Informations extraites du CV, à vérifier par le candidat */}
            <fieldset disabled={isParsing} className="bg-slate-50 rounded-xl p-5 border border-slate-200/90 mb-6 space-y-5 disabled:opacity-50">
              <div>
                <h3 className="text-sm font-bold text-[#1A3A5C] flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  <span>Vérifie tes informations</span>
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  L'IA n'utilise que ce qui est écrit ici. Corrige ou complète si besoin.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([
                  ["fullName", "Nom et prénom *"],
                  ["title", "Titre professionnel actuel"],
                  ["email", "E-mail"],
                  ["phone", "Téléphone"],
                  ["location", "Ville"],
                  ["linkedin", "LinkedIn"],
                ] as const).map(([field, label]) => (
                  <div key={field}>
                    <label htmlFor={`cand-${field}`} className={labelClass}>{label}</label>
                    <input
                      id={`cand-${field}`}
                      type="text"
                      value={candidate[field]}
                      onChange={(e) => setField(field, e.target.value)}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>

              <div>
                <label htmlFor="cand-summary" className={labelClass}>Résumé</label>
                <textarea
                  id="cand-summary"
                  rows={3}
                  value={candidate.summary}
                  onChange={(e) => setField("summary", e.target.value)}
                  className={`${inputClass} leading-relaxed`}
                />
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 mb-2">Expériences</div>
                <div className="space-y-3">
                  {candidate.experiences.map((exp, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_9rem_auto] gap-2 items-center">
                        <input aria-label="Poste" placeholder="Poste" value={exp.role} onChange={(e) => updateExperience(i, { role: e.target.value })} className={inputClass} />
                        <input aria-label="Entreprise" placeholder="Entreprise" value={exp.company} onChange={(e) => updateExperience(i, { company: e.target.value })} className={inputClass} />
                        <input aria-label="Période" placeholder="2021 - 2024" value={exp.period} onChange={(e) => updateExperience(i, { period: e.target.value })} className={inputClass} />
                        <button
                          type="button"
                          aria-label="Supprimer cette expérience"
                          onClick={() => setCandidate((prev) => ({ ...prev, experiences: prev.experiences.filter((_, x) => x !== i) }))}
                          className="p-2 text-slate-400 hover:text-red-600 cursor-pointer justify-self-end"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        aria-label="Missions et résultats, un par ligne"
                        placeholder="Missions et résultats, un par ligne"
                        rows={Math.min(8, Math.max(2, exp.highlights.length + 1))}
                        value={exp.highlights.join("\n")}
                        onChange={(e) => updateExperience(i, { highlights: e.target.value.split("\n") })}
                        className={`${inputClass} leading-relaxed`}
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCandidate((prev) => ({ ...prev, experiences: [...prev.experiences, { role: "", company: "", period: "", highlights: [] }] }))}
                  className="mt-2 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  + Ajouter une expérience
                </button>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-700 mb-2">Formations</div>
                <div className="space-y-2">
                  {candidate.education.map((edu, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_9rem_auto] gap-2 items-center">
                      <input aria-label="Diplôme" placeholder="Diplôme" value={edu.degree} onChange={(e) => updateEducation(i, { degree: e.target.value })} className={inputClass} />
                      <input aria-label="École" placeholder="École" value={edu.school} onChange={(e) => updateEducation(i, { school: e.target.value })} className={inputClass} />
                      <input aria-label="Année" placeholder="Année" value={edu.year} onChange={(e) => updateEducation(i, { year: e.target.value })} className={inputClass} />
                      <button
                        type="button"
                        aria-label="Supprimer cette formation"
                        onClick={() => setCandidate((prev) => ({ ...prev, education: prev.education.filter((_, x) => x !== i) }))}
                        className="p-2 text-slate-400 hover:text-red-600 cursor-pointer justify-self-end"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setCandidate((prev) => ({ ...prev, education: [...prev.education, { degree: "", school: "", year: "" }] }))}
                  className="mt-2 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  + Ajouter une formation
                </button>
              </div>

              {([
                ["skillsText", "Compétences (séparées par des virgules)"],
                ["languagesText", "Langues (séparées par des virgules)"],
                ["certificationsText", "Certifications (séparées par des virgules)"],
              ] as const).map(([field, label]) => (
                <div key={field}>
                  <label htmlFor={`cand-${field}`} className={labelClass}>{label}</label>
                  <textarea
                    id={`cand-${field}`}
                    rows={field === "skillsText" ? 3 : 1}
                    value={candidate[field]}
                    onChange={(e) => setField(field, e.target.value)}
                    className={`${inputClass} leading-relaxed`}
                  />
                </div>
              ))}
            </fieldset>

            {formError && (
              <p role="alert" id="form-error" className="mb-6 text-sm font-medium text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </p>
            )}

            {/* Options de Génération : Langue & Ton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div>
                <label htmlFor="gen-lang-select" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Langue de rédaction
                </label>
                <select
                  id="gen-lang-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-[#1F2937] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3A5C]"
                >
                  <option value="fr">Français (France / Belgique / Suisse)</option>
                  <option value="en">English (US / UK / International)</option>
                  <option value="es">Español</option>
                  <option value="de">Deutsch</option>
                  <option value="it">Italiano</option>
                  <option value="pt">Português</option>
                </select>
              </div>

              <div>
                <label htmlFor="gen-tone-select" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Ton rédactionnel
                </label>
                <select
                  id="gen-tone-select"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-[#1F2937] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A3A5C]"
                >
                  <option value="Professionnel & Axé Résultats">Professionnel & Axé Résultats</option>
                  <option value="Direct & Percutant">Direct & Percutant</option>
                  <option value="Cadre Supérieur & Leadership">Cadre Supérieur & Leadership</option>
                  <option value="Créatif & Moderne">Créatif & Moderne</option>
                </select>
              </div>
            </div>

            {/* Actions : Retour / Bouton Générer Principal */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-[#1A3A5C] flex items-center gap-1.5 transition-colors cursor-pointer order-2 sm:order-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Modifier l'offre</span>
              </button>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto order-1 sm:order-2">
                {/* Bannière d'information / Badge du quota */}
                {isPaidUser ? (
                  <span
                    id="badge-quota-status"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>⚡ Accès Pro Illimité</span>
                  </span>
                ) : freeUsedEffective ? (
                  <button
                    type="button"
                    id="badge-quota-status"
                    onClick={onOpenPaywall || onOpenPricing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs cursor-pointer hover:bg-amber-100 transition-colors whitespace-nowrap"
                    title="Cliquez pour voir les offres Premium"
                  >
                    <span>🔒 Limite gratuite atteinte</span>
                  </button>
                ) : (
                  <span
                    id="badge-quota-status"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs whitespace-nowrap"
                  >
                    <span>🎁 1 essai gratuit disponible</span>
                  </span>
                )}

                <button
                  type="submit"
                  disabled={isLoading || isParsing}
                  id="btn-generate-cv"
                  className={`w-full sm:w-auto px-7 py-3.5 text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50 ${
                    freeUsedEffective
                      ? "bg-slate-900 hover:bg-slate-800 ring-1 ring-slate-700 hover:shadow-lg"
                      : "bg-emerald-600 hover:bg-emerald-700 hover:shadow-lg"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {freeUsedEffective
                      ? "Passer à Premium pour générer (30s)"
                      : "Générer mon CV & Lettre optimisés (30s)"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
