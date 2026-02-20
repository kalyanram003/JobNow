/**
 * Deduplicates newly fetched jobs against the job history from the last 5 days.
 */
export function deduplicateJobs(newJobs, jobHistory) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 5);

    const recentHistory = (jobHistory || []).filter((entry) => {
        const d = new Date(entry.fetchedDate);
        return d >= cutoff;
    });

    const seenUrls = new Set();
    recentHistory.forEach((entry) => {
        (entry.jobs || []).forEach((job) => {
            if (job.apply_link_direct) {
                seenUrls.add(job.apply_link_direct.trim().toLowerCase());
            }
        });
    });

    const uniqueJobs = (newJobs || []).filter((job) => {
        const url = (job.apply_link_direct || '').trim().toLowerCase();
        return url && !seenUrls.has(url);
    });

    return {
        uniqueJobs,
        removedCount: (newJobs || []).length - uniqueJobs.length,
    };
}

/**
 * Removes job history entries older than 5 days.
 */
export function purgeOldHistory(jobHistory) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 5);

    return (jobHistory || []).filter((entry) => {
        const d = new Date(entry.fetchedDate);
        return d >= cutoff;
    });
}
