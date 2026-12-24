const headerNavLinks = [
  { href: '/projects', title: 'Projects' },
  { href: '/posts', title: 'Posts' },
  // its payload holds the whole map (40 KB): fetched on click, not on every page of the site
  { href: '/ai-map', title: 'AI Map', prefetch: false },
  { href: '/kb', title: 'Notes' },
  { href: '/about', title: 'About' },
]

export default headerNavLinks
