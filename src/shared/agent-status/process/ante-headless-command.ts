import { optionName } from './print-mode-headless-command'

const ANTE_HEADLESS_PROMPT_FLAGS = new Set(['--prompt', '-p'])

// `ante [OPTIONS] [COMMAND]`: documented subcommands run without hosting the interactive TUI.
const ANTE_NON_TUI_SUBCOMMANDS = new Set([
  'auth',
  'mcp',
  'usage',
  'serve',
  'gateway',
  'update',
  'offline',
  'tools',
  'rage',
  'catalog',
  'doctor'
])

function isAnteHeadlessPromptFlag(token: string): boolean {
  const name = optionName(token)
  return ANTE_HEADLESS_PROMPT_FLAGS.has(name) || /^-p[^-]/.test(name)
}

export function isAnteHeadlessOneShotCommand(tokens: readonly string[]): boolean {
  // Only the global `--profile` may precede a subcommand; after any session flag a bare word is flattened value text.
  let mayPrecedeSubcommand = true
  for (let index = 1; index < tokens.length; index += 1) {
    const token = tokens[index]
    const name = optionName(token)
    // `--draft` opens the interactive TUI and conflicts with `-p`, so later `-p` tokens are flattened draft text.
    if (name === '--draft') {
      return false
    }
    if (isAnteHeadlessPromptFlag(token)) {
      return true
    }
    if (name === '--profile') {
      if (!token.includes('=')) {
        index += 1
      }
      continue
    }
    if (token.startsWith('-')) {
      mayPrecedeSubcommand = false
      continue
    }
    if (mayPrecedeSubcommand && ANTE_NON_TUI_SUBCOMMANDS.has(token)) {
      return true
    }
  }
  return false
}
