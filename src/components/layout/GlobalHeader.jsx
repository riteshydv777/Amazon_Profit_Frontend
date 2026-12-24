import Navbar from "../Navbar";

export default function GlobalHeader({ onOpenMobileSidebar }) {
  return <Navbar sidebarMode onOpenMobileSidebar={onOpenMobileSidebar} />;
}
