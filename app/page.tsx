import { ThemeToggle } from "./theme-toggle";
import { ProjectPreview } from "./project-preview";
import { AsciiScene, TechMarquee } from "./visual-effects";

const projects = [
  {
    name: "Banggala Stock",
    category: "Inventory management",
    stack: "React · TypeScript · Vite · Tailwind CSS · Supabase · PostgreSQL",
    description: "At Kedai Kopi Banggala, a single drink can use several ingredients. Instead of asking staff to update each one by hand, Banggala Stock deducts the quantities in the recipe whenever they record a sale.",
    detail: "If the connection drops mid-shift, staff with an active session can keep recording sales. The app queues those changes on the device and syncs them when the connection returns.",
    preview: {
      src: "/banggala-stock.webp",
      width: 1440,
      height: 900,
      alt: "Banggala Stock dashboard showing ingredient counts, low-stock alerts and a seven-day sales chart.",
      caption: "Stock levels and weekly sales in local mode, using sample data.",
    },
    liveUrl: "https://stock-management-kedaikopibanggala.vercel.app",
    repo: "https://github.com/galapanuga/STOCK-MANAGEMENT-KEDAI-KOPI-BANGGALA",
  },
  {
    name: "NoteKu",
    category: "Web app / PWA",
    stack: "React · Vite · Supabase",
    description: "When the Wi-Fi drops during a lecture, you can still edit and save your notes. NoteKu queues the changes on your device and syncs them to your account when you reconnect.",
    preview: {
      src: "/noteku-editor.png",
      width: 1280,
      height: 1040,
      alt: "NoteKu editor showing a networking note and its Tersimpan lokal (saved locally) indicator.",
      caption: "A computer networks lecture note, saved locally.",
    },
    liveUrl: "https://noteku-ppb.vercel.app",
    repo: "https://github.com/fardanufa/Noteku-v2.0---Responsi-Mod-5-PPPB",
  },
  {
    name: "Kedai Kopi Banggala",
    category: "Coffee shop website",
    stack: "Next.js · React · CSS",
    description: "Visitors can browse the menu, check opening hours and find this coffee shop in Gunungjati, Cirebon. For delivery, the site links directly to GoFood and GrabFood.",
    preview: {
      src: "/kedai-banggala.webp",
      width: 1440,
      height: 950,
      alt: "Kedai Kopi Banggala homepage with a photo of Kopi Susu Gaoel, opening hours and links to the menu and directions.",
      caption: "The shop’s signature milk coffee on the homepage.",
    },
    liveUrl: "https://kedaikopibanggala.vercel.app",
  },
  {
    name: "NGESREP",
    category: "Web app / PWA",
    stack: "HTML · JavaScript · Tailwind CSS · Express · Supabase",
    description: "Students on a budget can search 15 recipes, filter by category, and check off ingredients as they cook. Sign in to sync favorites across devices and view them offline.",
    preview: {
      src: "/ngesrep.png",
      width: 1170,
      height: 844,
      alt: "NGESREP showing a drink search, the ingredient checklist for Wedang Jahe Serai, and kitchen tips.",
      caption: "Ginger and lemongrass tea for Rp4,000 per serving.",
    },
    liveUrl: "https://ngesrep.vercel.app",
    repo: "https://github.com/fardanufa/NGESREP",
  },
];

export default function Home() {
  return (
    <main className="site-shell" id="home">
      <nav className="nav" aria-label="Main navigation">
        <a className="wordmark" href="#home" aria-label="Fardanu Fibri Alfarizi, home">
          FF <span>//</span>
        </a>
        <div className="nav-links">
          <a href="#home">Home</a>
          <span aria-hidden="true">//</span>
          <a href="#work">Work</a>
          <span aria-hidden="true">//</span>
          <a href="#about">About</a>
          <span aria-hidden="true">//</span>
          <a href="#contact">Contact</a>
          <span aria-hidden="true">//</span>
          <ThemeToggle />
        </div>
      </nav>

      <section className="hero">
        <h1>
          Fardanu
          <br />
          Fibri{" "}
          <br />
          Alfarizi.
        </h1>

        <AsciiScene />

        <div className="hero-meta">
          <p>
            Computer Engineering student building web applications for everyday problems.
          </p>
          <span className="availability">Open to internships</span>
          <a className="hero-scroll" href="#work">
            Selected work <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v13m-6-6 6 6 6-6" fill="none" stroke="currentColor" /></svg>
          </a>
        </div>
      </section>

      <TechMarquee />

      <section className="work section" id="work">
        <div className="section-heading">
          <h2>Selected projects.</h2>
          <p>Business tools, offline-first apps, and websites.<br />
            <a href="https://github.com/fardanufa" target="_blank" rel="noreferrer">View GitHub</a>
          </p>
        </div>

        <div className="project-list">
          {projects.map((project) => (
            <article className="project" key={project.name}>
              <div className="project-heading">
                <h3>
                  <a href={project.liveUrl} target="_blank" rel="noreferrer">
                    {project.name}
                  </a>
                </h3>
                <span className="project-category">{project.category}</span>
              </div>
              <ProjectPreview name={project.name} {...project.preview} />
              <div className="project-detail">
                <div>
                  <p>{project.description}</p>
                  {project.detail && <p>{project.detail}</p>}
                </div>
                <span className="project-stack">{project.stack}</span>
                <div className="project-links">
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Visit website: ${project.name}`}>
                    Visit website <span aria-hidden="true">↗</span>
                  </a>
                  {project.repo && (
                    <a href={project.repo} target="_blank" rel="noreferrer" aria-label={`GitHub repository for ${project.name}`}>
                      GitHub <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about section" id="about">
        <h2>About.</h2>
        <div className="about-body">
          <p className="about-lede">Software from idea to working app.</p>
          <div className="about-copy">
            <p>
              I’m a Computer Engineering student interested in how software solves everyday
              problems. My projects range from an inventory system for a local coffee shop
              to a note-taking app that works without an internet connection.
            </p>
            <a href="mailto:fardanufibri25@gmail.com" className="text-link">
              Get in touch <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="footer" id="contact">
        <p>Open to internships and collaboration</p>
        <a href="mailto:fardanufibri25@gmail.com" className="footer-cta">
          Let’s build something useful.
        </a>
        <div className="footer-bottom">
          <a className="wordmark" href="#home" aria-label="Back to home">
            FF <span>//</span>
          </a>
          <span>© 2026 Fardanu Fibri Alfarizi</span>
          <a href="https://github.com/fardanufa" target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
          </a>
          <a href="mailto:fardanufibri25@gmail.com">Email</a>
        </div>
      </footer>
    </main>
  );
}
