const paths = {
  bell: <><path d="M6 16V10.5a6 6 0 0 1 12 0V16l1.5 2h-15z" /><path d="M10.5 21h3" /></>,
  sidebar: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M9.5 4v16" /></>,
  overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  student: <><path d="m3 10 9-5 9 5-9 5z" /><path d="M7 12v5c3 2 7 2 10 0v-5M21 10v6" /></>,
  family: <><circle cx="8" cy="8" r="3" /><circle cx="17" cy="8" r="3" /><path d="M2 21v-2a5 5 0 0 1 10 0v2M12 21v-2a5 5 0 0 1 10 0v2" /></>,
  teacher: <><rect x="3" y="3" width="18" height="13" rx="2" /><path d="M8 21h8M12 16v5M7 11l3-3 2 2 3-4 2 2" /></>,
  groups: <><circle cx="12" cy="7" r="3" /><circle cx="5" cy="10" r="2" /><circle cx="19" cy="10" r="2" /><path d="M7 21v-2a5 5 0 0 1 10 0v2M1 21v-1a4 4 0 0 1 5-4M23 21v-1a4 4 0 0 0-5-4" /></>,
  enrollment: <><path d="M6 3h12v18H6z" /><path d="M9 7h6M9 11h6M9 15h3" /><path d="m14 17 2 2 4-4" /></>,
  attendance: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18m-13 5 2 2 5-5" /></>,
  payments: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>,
  programs: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" /><path d="M17 14v6M14 17h6" /></>,
  generations: <><path d="M12 3v6M5 21v-4a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4" /><circle cx="12" cy="6" r="3" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /></>,
  subjects: <><path d="M4 5a3 3 0 0 1 3-2h5v18H7a3 3 0 0 0-3 2zM20 5a3 3 0 0 0-3-2h-5v18h5a3 3 0 0 1 3 2z" /></>,
  evaluations: <><path d="M9 3h6l1 3h4v15H4V6h4z" /><path d="m8 14 3 3 6-7" /></>,
  children: <><path d="M12 21s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.3-8 11-8 11z" /></>,
  settings: <><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="3" /><circle cx="8" cy="17" r="3" /></>,
  switch: <><path d="M4 8h15l-4-4M20 16H5l4 4" /></>,
  signout: <><path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4" /></>,
  more: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  learning: <><path d="M5 4h12a2 2 0 0 1 2 2v15H7a2 2 0 0 1-2-2z" /><path d="M5 17h14M9 8h6M9 12h4" /></>,
};

export default function NavigationIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {paths[name] || paths.overview}
      </g>
    </svg>
  );
}
