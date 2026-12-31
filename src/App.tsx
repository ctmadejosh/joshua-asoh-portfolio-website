import { Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Layout from "./components/site/Layout";
import Home from "./pages/Home";
import Work from "./pages/Work";
import AboutPage from "./pages/AboutPage";
import CaseStudy from "./pages/CaseStudy";
import ProjectsPage from "./pages/ProjectsPage";
import NotesPage from "./pages/NotesPage";
import PostPage from "./pages/PostPage";
import ResumePage from "./pages/ResumePage";
import ExperiencePage from "./pages/ExperiencePage";
import ContactPage from "./pages/ContactPage";
import InboxPage from "./pages/InboxPage";
import PrivacyPage from "./pages/PrivacyPage";
import StatusPage from "./pages/StatusPage";
import NotFound from "./pages/NotFound";
import WebDesignPage from "./pages/WebDesignPage";
import ChangelogIndexPage from "./pages/ChangelogIndexPage";
import ChangelogPage from "./pages/ChangelogPage";
import CodingPage from "./pages/CodingPage";

/** Routes only; the router itself comes from main.tsx (browser) or entry-server.tsx (pre-render). */
const App = () => (
  <>
    <Toaster position="bottom-center" />
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<CaseStudy />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/:slug" element={<PostPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/changelog" element={<ChangelogIndexPage />} />
        <Route path="/projects/changelog/:slug" element={<ChangelogPage />} />
        <Route path="/coding" element={<CodingPage />} />
        <Route path="/experience" element={<ExperiencePage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/web-design" element={<WebDesignPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/inbox" element={<InboxPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </>
);

export default App;
