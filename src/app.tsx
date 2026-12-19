import { Route, Routes } from "react-router"
import { Shell } from "./components/shell"
import { ClientPage } from "./pages/client"
import { Clients, Finance, Hiring, Projects, Sales } from "./pages/apps"
import { DesignSystem } from "./pages/design-system"
import { Home } from "./pages/home"
import { NotFound } from "./pages/not-found"

export const App = () => (
  <Shell>
    <Routes>
      <Route index element={<Home />} />
      <Route path="projects" element={<Projects />} />
      <Route path="clients" element={<Clients />} />
      <Route path="clients/:id" element={<ClientPage />} />
      <Route path="finance" element={<Finance />} />
      <Route path="hiring" element={<Hiring />} />
      <Route path="sales" element={<Sales />} />
      <Route path="design-system" element={<DesignSystem />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Shell>
)
