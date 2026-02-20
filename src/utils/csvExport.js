/**
 * Exports the applied jobs list as a downloadable CSV file.
 */
export function exportAppliedJobsCSV(appliedJobs) {
    const headers = ['Company Name', 'Job Title', 'Applied Date', 'Status', 'Follow-up Date', 'Notes', 'Apply Link'];

    const escapeCell = (val) => {
        const str = String(val || '');
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const rows = (appliedJobs || []).map((job) => [
        escapeCell(job.company_name),
        escapeCell(job.job_title),
        escapeCell(job.appliedDate),
        escapeCell(job.status),
        escapeCell(job.followUpDate),
        escapeCell(job.notes),
        escapeCell(job.apply_link_direct),
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'applied-jobs.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
