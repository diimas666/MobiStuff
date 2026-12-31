/**
 * Запуск GitHub Actions workflow через workflow_dispatch.
 * Розкладом GitHub (schedule) не користуємось як основним: під навантаженням він
 * запізнюється на години (cron 04:00 UTC фактично стартував о 13:00–20:00 UTC).
 * Dispatch стартує одразу.
 *
 * Потрібні змінні оточення на Vercel:
 *  - GITHUB_DISPATCH_TOKEN — fine-grained token, репозиторій MobiStuff, Actions: Read and write
 *  - GITHUB_REPO (необовʼязково) — за замовчуванням diimas666/MobiStuff
 */
export async function dispatchWorkflow(workflowFile: string, ref = 'main') {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) throw new Error('GITHUB_DISPATCH_TOKEN не задано на Vercel');
  const repo = process.env.GITHUB_REPO || 'diimas666/MobiStuff';

  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/${encodeURIComponent(workflowFile)}/dispatches`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'mobistuff-cron',
      },
      body: JSON.stringify({ ref }),
      signal: AbortSignal.timeout(15000),
    }
  );

  // Успіх: 204 No Content (або 200 у новішій версії API)
  if (res.status !== 204 && res.status !== 200) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub dispatch ${res.status}: ${text.slice(0, 200)}`);
  }
}

/** Година й дата за Києвом (враховує літній/зимовий час) */
export function kyivNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kyiv',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  return { hour };
}
