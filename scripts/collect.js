
const tutorRecruitmentPatterns = [
  /\brecruit(?:ing|ment)?\s+(?:freelance\s+)?tutors?\b/i,
  /\bhiring\s+(?:freelance\s+)?tutors?\b/i,
  /\bonboard(?:ing)?\s+(?:freelance\s+)?tutors?\b/i,
  /\btutor recruitment\b/i,
  /\btutor network\b/i,
  /\bexpand(?:ing)?\s+(?:our\s+)?tutor(?:ing)?\s+team\b/i,
  /\btutors?\s+for\s+our\s+platform\b/i,
  /\bjoin\s+(?:our|the)\s+tutor(?:ing)?\s+platform\b/i,
  /\bfreelance tutor opportunities\b/i,
  /\bteaching opportunities at\b/i,
  /\bstudents will be assigned to tutors\b/i,
  /\bwe are looking for .*tutors?\b/i
];

const mathsSubjectPatterns = [
  /\bmathematics\b/i,
  /\bmaths\b/i,
  /\bmath\b/i,
  /\balgebra\b/i,
  /\bgeometry\b/i,
  /\bcalculus\b/i,
  /\btrigonometry\b/i,
  /\bstatistics\b/i,
  /\bGCSE\b/i,
  /\bIGCSE\b/i,
  /\bSAT\b/i,
  /\bgrade[s]?\s*[6-9]\b/i,
  /\bA[- ]?Level\b/i
];

const chemistrySubjectPatterns = [
  /\bchemistry\b/i,
  /\bchemical science\b/i,
  /\borganic chemistry\b/i,
  /\binorganic chemistry\b/i,
  /\bphysical chemistry\b/i,
  /\bGCSE chemistry\b/i,
  /\bIGCSE chemistry\b/i,
  /\bA[- ]?Level chemistry\b/i,
  /\bhigh school chemistry\b/i
];

const tutoringRequestPatterns = [
  /\btutor\b/i,
  /\btutoring\b/i,
  /\btuition\b/i,
  /\blessons?\b/i,
  /\bteach(?:er|ing)?\b/i,
  /\bneed(?:ing)?\b/i,
  /\blooking for\b/i,
  /\bseeking\b/i,
  /\bhelp with\b/i,
  /\bhelp me\b/i,
  /\bhelp my\b/i,
  /\bwant to learn\b/i,
  /\bprivate lessons?\b/i,
  /\bone[- ]to[- ]one\b/i,
  /\bonline classes\b/i
];

function classifyLead(title, description) {
  const titleText = clean(title);
  const bodyText = removeSkillTags(clean(description));
  const combined = `${titleText} ${bodyText}`.trim();

  if (!combined) {
    return { type: "rejected", reason: "empty_content" };
  }

  if (hasAny(employmentPatterns, combined)) {
    return { type: "rejected", reason: "employment_listing" };
  }

  if (hasAny(irrelevantPatterns, combined)) {
    return { type: "rejected", reason: "research_or_information" };
  }

  if (hasAny(specialistOnlyPatterns, combined)) {
    return { type: "rejected", reason: "unrelated_specialist_service" };
  }

  if (hasAny(tutorRecruitmentPatterns, combined)) {
    return { type: "rejected", reason: "tutor_recruitment" };
  }

  const hasMaths = hasAny(mathsSubjectPatterns, combined);
  const hasChemistry = hasAny(chemistrySubjectPatterns, combined);
  const hasTutoringIntent = hasAny(tutoringRequestPatterns, combined);

  if ((hasMaths || hasChemistry) && hasTutoringIntent) {
    return {
      type: "direct_tutoring_client",
      reason: null
    };
  }

  // Reject tutoring requests for biology and all other subjects.
  if (
    /\btutor(?:ing)?\b|\btuition\b|\blessons?\b|\bteach(?:er|ing)?\b/i.test(combined)
  ) {
    return {
      type: "rejected",
      reason: hasMaths || hasChemistry
        ? "no_clear_tutoring_request"
        : "unsupported_tutoring_subject"
    };
  }

  // Keep the existing website-development classification unchanged.
  if (
    hasAny(appOnlyPatterns, titleText) &&
    !hasAny(websitePatterns, titleText)
  ) {
    return { type: "rejected", reason: "mobile_app_only" };
  }

  const hasWebsiteSubject =
    hasAny(websitePatterns, titleText) ||
    hasAny(websitePatterns, bodyText);

  const hasDeliverable =
    hasAny(websiteDeliverablePatterns, titleText) ||
    hasAny(websiteDeliverablePatterns, bodyText);

  if (hasWebsiteSubject && hasDeliverable) {
    return {
      type: "direct_website_client",
      reason: null
    };
  }

  return {
    type: "rejected",
    reason: "no_clear_client_deliverable"
  };
}
