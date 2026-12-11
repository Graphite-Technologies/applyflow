import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    // `react-hooks/set-state-in-effect` flags the standard hydration-safe
    // "read a browser-only value after mount" pattern (useState + one-shot
    // useEffect) used by the greeting, useToday(), next-themes, and
    // matchMedia-based useIsMobile. These are intentional, so the rule is
    // disabled rather than weakening the hydration-safety implementation.
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', '.env*'],
  },
]

export default eslintConfig
