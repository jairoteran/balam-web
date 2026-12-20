try {
  const response = await fetch("http://127.0.0.1:3000/api/health", { signal: AbortSignal.timeout(6500) });
  if (!response.ok || (await response.json()).status !== "ok") process.exitCode = 1;
} catch { process.exitCode = 1; }
