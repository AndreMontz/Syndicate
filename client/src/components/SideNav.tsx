import { NavLink } from "react-router-dom";

const items: { to: string; label: string; tag?: string }[] = [
  { to: "/", label: "Dashboard", tag: "DSH" },
  { to: "/jobs", label: "Jobs", tag: "JOB" },
  { to: "/inventory", label: "Inventory", tag: "INV" },
  { to: "/market", label: "Market", tag: "MKT" },
  { to: "/craft", label: "Craft", tag: "CRF" },
  { to: "/combat", label: "Combat", tag: "CMB" },
  { to: "/guild", label: "Guild", tag: "GLD" },
  { to: "/collection", label: "Collection", tag: "COL" },
  { to: "/research", label: "Research", tag: "RSH" },
  { to: "/leaderboard", label: "Leaderboard", tag: "LDR" },
  { to: "/blackmarket", label: "Black Market", tag: "BLK" },
];

export default function SideNav() {
  return (
    <nav className="panel p-2 sticky top-[60px]">
      <div className="label px-2 py-1">Terminal</div>
      <ul className="flex md:flex-col flex-wrap gap-1">
        {items.map((it) => (
          <li key={it.to}>
            <NavLink
              to={it.to}
              end={it.to === "/"}
              className={({ isActive }) =>
                "flex items-center gap-2 px-3 py-2 rounded text-sm transition border " +
                (isActive
                  ? "bg-accent/10 text-accent border-accent/40"
                  : "border-transparent text-ink hover:bg-panel hover:border-edge")
              }
            >
              <span className="text-[9px] tracking-widest text-muted">{it.tag}</span>
              <span>{it.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
