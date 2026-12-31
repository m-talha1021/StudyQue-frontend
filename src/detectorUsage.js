// Plagiarism Checker daily-limit counter + report text. Kept separate
// from plagiarism.js so the heavy detector loads only on demand.

export function aiDetectionReportAsText(report) {
  if (!report) return "";
  if (Array.isArray(report.signals)) {
    const lines = [
      `Plagiarism Checker: ${report.percentage}% plagiarised content — ${report.verdict}.`,
      `${report.totalWords || 0} words, ${report.totalSentences || 0} sentences.`,
    ];
    return lines.join("\n");
  }
  // Legacy plagiarism report (shape).
  if (typeof report.percentage !== "number") return "";
  const lines = [
    `Plagiarism check (saved before the AI detector update): ${report.percentage}% similarity.`,
    `Checked against ${report.checkedItems || 0} saved items in your StudyQue library (your own saved materials only — not the internet).`,
    `${report.matchedSentences || 0} of ${report.totalSentences || 0} sentences matched a saved item.`,
  ];
  if (Array.isArray(report.sources) && report.sources.length) {
    lines.push("Matched sources:");
    for (const source of report.sources) {
      lines.push(
        `- ${source.title}: ${source.matchedCount} sentence(s), ${source.percent}% of the document.`
      );
    }
  }
  if (Array.isArray(report.matches) && report.matches.length) {
    lines.push("Matched sentences:");
    for (const match of report.matches) {
      lines.push(`- "${match.sentence}" (source: ${match.sourceTitle})`);
    }
  }
  return lines.join("\n");
}

// Daily limit (Task G): 2 AI Detector checks per day.
export const AI_DETECTOR_DAILY_LIMIT = 2;
export const AI_DETECTOR_USAGE_KEY = "sq-ai-detector-usage";

export function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function readAIDetectorUsage(storage) {
  const store =
    storage ||
    (typeof localStorage !== "undefined" ? localStorage : null);
  if (!store) return { date: localDateString(), count: 0 };
  try {
    const raw = store.getItem(AI_DETECTOR_USAGE_KEY);
    if (!raw) return { date: localDateString(), count: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.count !== "number") {
      return { date: localDateString(), count: 0 };
    }
    if (parsed.date !== localDateString()) {
      return { date: localDateString(), count: 0 };
    }
    return { date: parsed.date, count: parsed.count };
  } catch (error) {
    return { date: localDateString(), count: 0 };
  }
}

export function remainingAIDetectorChecks(storage) {
  const usage = readAIDetectorUsage(storage);
  return Math.max(0, AI_DETECTOR_DAILY_LIMIT - usage.count);
}

export function recordAIDetectorCheck(storage) {
  const store =
    storage ||
    (typeof localStorage !== "undefined" ? localStorage : null);
  const usage = readAIDetectorUsage(store);
  const next = {
    date: localDateString(),
    count: usage.count + 1,
  };
  if (store) {
    try {
      store.setItem(AI_DETECTOR_USAGE_KEY, JSON.stringify(next));
    } catch (error) {
      // Storage full / unavailable: the check still ran; the
      // counter simply cannot persist.
    }
  }
  return next;
}
