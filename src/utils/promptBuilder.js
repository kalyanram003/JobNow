/**
 * Builds the default AI prompt from the user's parsed resume profile.
 */
export function buildDefaultPrompt(resumeProfile) {
    const prompt = {
        role: "job_research_assistant",
        objective: "Find active job openings matching this candidate. Return ONLY valid JSON array of jobs. No explanations, no markdown, no wrapping text.",
        candidate_profile: resumeProfile.candidate_profile || resumeProfile,
        search_filters: resumeProfile.search_filters || {},
        mandatory_filters: {
            must_include_any_keyword: resumeProfile.search_filters?.mandatory_requirements?.must_include_any || ["Java", "Spring Boot", "Backend"],
            maximum_experience_required: "2 years",
            job_status: "Active and Open",
        },
        search_sources: [
            "LinkedIn Jobs",
            "Indeed",
            "Naukri",
            "Wellfound",
            "Cutshort",
            "Instahyre",
            "Company Career Pages",
        ],
        deduplication_rules: {
            remove_duplicates_by: "exact_job_posting_url",
            ignore_career_homepage_links: true,
        },
        output_requirements: {
            format: "strict_json_only",
            jobs_array_structure: [
                {
                    company_name: "string",
                    job_title: "string",
                    location: "string",
                    experience_required: "string",
                    key_skills: ["string"],
                    salary_range: "string or null",
                    job_description_summary: "3-4 lines",
                    apply_link_direct: "DIRECT URL to exact posting — not homepage",
                    posted_date: "YYYY-MM-DD",
                    match_score_1_to_10: "number",
                    fresher_or_immediate_joiner_flag: "Yes/No",
                },
            ],
            additional_sections: {
                top_10_strongest_matches: "sorted by match_score desc",
                summary: {
                    total_jobs_found: "number",
                    top_5_companies_hiring_most: [{ company_name: "string", number_of_openings: "number" }],
                    most_demanded_skills_across_listings: ["string"],
                },
            },
        },
        critical_instructions: [
            "Return ONLY valid JSON",
            "apply_link_direct = direct URL to specific posting only",
            "Remove all duplicates",
            "Max 2 years experience strictly",
            "Flag Fresher Eligible / Immediate Joiner jobs",
            "All jobs must be currently open",
        ],
    };

    return JSON.stringify(prompt, null, 2);
}

/**
 * Builds a resume parsing prompt from raw resume text.
 */
export function buildResumeParsePrompt(resumeText) {
    return `You are a resume parser. Extract structured profile data from the following resume text.
Return ONLY valid JSON with this structure:
{
  "candidate_profile": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "skills": ["string"],
    "education": "string",
    "experience_years": "string",
    "current_role": "string"
  },
  "search_filters": {
    "preferred_locations": ["string"],
    "preferred_roles": ["string"],
    "preferred_salary_range": "string",
    "mandatory_requirements": {
      "must_include_any": ["string"]
    }
  }
}

Resume text:
${resumeText}`;
}
