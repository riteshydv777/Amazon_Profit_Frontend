import GlobalSidebar, { useUnifiedSidebarState } from "./GlobalSidebar";

export { useUnifiedSidebarState };

export default function AppSidebar(props) {
  return <GlobalSidebar {...props} />;
}
