export async function runCleanup(actions: readonly (() => Promise<void>)[]): Promise<void> {
  const failures: string[] = [];

  for (const action of [...actions].reverse()) {
    try {
      await action();
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }

  if (failures.length > 0) {
    throw new Error(`Test resource cleanup failed:\n${failures.join('\n')}`);
  }
}
