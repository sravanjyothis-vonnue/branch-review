export interface TokenReader {
  hasMore(): boolean;
  /** Returns the next token, or throws if the output ended earlier than expected. */
  next(): string;
}

/** Walks through pre-split Git output, so parsers can consume records of varying length. */
export function createTokenReader(tokens: readonly string[]): TokenReader {
  let position = 0;

  return {
    hasMore: () => position < tokens.length,
    next: () => {
      const token = tokens[position];

      if (token === undefined) {
        throw new Error('Unexpected end of Git output.');
      }

      position += 1;
      return token;
    },
  };
}
