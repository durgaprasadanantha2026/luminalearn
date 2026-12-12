// All copy, brand and navigation for LuminaLearn live here.

export type NavItem = { to: string; label: string }

export const BRAND = {
  name: 'LuminaLearn',
  first: 'Lumina',
  second: 'Learn',
  tagline: 'Turn raw study materials into structured guides, flashcards and exam plans.',
  email: 'hello@luminalearn.app',
}

export const COMMON = {
  skip: 'Skip to main content',
  menuOpen: 'Open menu',
  menuClose: 'Close menu',
  reserve: 'Start studying',
  backHome: 'Back home',
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Workspace' },
  { to: '/mastery', label: 'Mastery' },
  { to: '/planner', label: 'Planner' },
]

export type FooterColumn = { title: string; links: { to: string; label: string }[] }

export const FOOTER = {
  columns: [
    {
      title: 'Product',
      links: [
        { to: '/dashboard', label: 'Workspace' },
        { to: '/mastery', label: 'Mastery' },
        { to: '/planner', label: 'Planner' },
      ],
    },
    {
      title: 'Company',
      links: [
        { to: '/', label: 'Home' },
        { to: '/privacy', label: 'Privacy' },
      ],
    },
  ] as FooterColumn[],
  legal: '© LuminaLearn. Your notes stay yours.',
}

export const NOT_FOUND = {
  title: 'Page not found',
  aside: 'lost in the stacks',
  body: 'The page you are looking for does not exist. Head back to the workspace.',
  home: 'Back home',
  menu: 'Open workspace',
}