type Tokens = Record<string, string>;

export const brandTheme: { base?: Tokens; light?: Tokens; dark?: Tokens } = {};
export const brandLogo: string | null = null;
export const brandMessages: Record<string, Record<string, string>> = {};
export const brandLinks = {
  docs: 'https://goose-docs.ai',
  newIssue: 'https://github.com/aaif-goose/goose/issues/new',
};
