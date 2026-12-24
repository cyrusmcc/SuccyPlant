// An import reads thousands of records from sources it doesn't control, so one bad record is reported and passed over.
const IN_A_ROW = 3;

/**
 * Does the work for each name in turn and returns the names that failed. Several failures in a row
 * mean a source is down rather than a record being bad, and that still stops the run.
 */
export async function eachPassingOver(names: readonly string[], work: (name: string) => Promise<void>): Promise<string[]> {
  const failed: string[] = [];
  let inARow = 0;
  for (const name of names) {
    try {
      await work(name);
      inARow = 0;
    } catch (error) {
      inARow += 1;
      if (inARow >= IN_A_ROW) throw error;
      failed.push(name);
      console.error(`${name} failed, passed over: ${String(error)}`);
    }
  }
  return failed;
}
