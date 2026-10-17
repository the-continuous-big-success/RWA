const paths = {
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0 0c2.2-2.2 3.4-5.2 3.4-9S14.2 5.2 12 3C9.8 5.2 8.6 8.2 8.6 12s1.2 6.8 3.4 9ZM3.6 12h16.8",
  send: "M21 3 10.2 13.2M21 3l-7.2 18-3.6-7.2L3 10.2 21 3Z",
  x: "M5 5l14 14M19 5 5 19",
  sun: "M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M16 14.5A6.5 6.5 0 0 1 9.2 4 6.5 6.5 0 1 0 16 14.5Z",
  swap: "M7 8h11M15 5l3 3-3 3M17 16H6M9 13l-3 3 3 3",
};

export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ico">
      <path d={paths[name]} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
