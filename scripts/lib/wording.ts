/** Letters and digits only, so line breaks, hyphens and quotation marks don't matter. */
const letters = (text: string) =>
  text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Compares statements with the text of a paper, however its lines are broken. */
export function readPaper(text: string) {
  const paper = letters(text);
  return {
    has: (statement: string) => paper.includes(letters(statement)),
    /** The first words of a statement that do appear in the paper, up to where they differ. */
    startOf: (statement: string) => {
      const words = statement.split(/\s+/);
      while (words.length > 0 && !paper.includes(letters(words.join(" ")))) words.pop();
      return words.join(" ");
    },
  };
}
