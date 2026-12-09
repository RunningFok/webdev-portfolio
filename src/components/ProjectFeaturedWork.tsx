import { useEffect, useRef } from "react";
import { motion, useAnimation, useInView, Variants } from "framer-motion";
import marzoniLogo from "../assets/clients/marzoni.jpeg";
import optLogo from "../assets/clients/opt-logo.png";
import vibewiseLogo from "../assets/clients/vibewise-logo.png";
import "./project.scss";

const cardVariants: Variants = {
  hidden: { opacity: 0, x: "-100%" },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      mass: 0.4,
      damping: 10,
      delay: 0.15,
      duration: 0.5,
    },
  },
};

interface ClientProject {
  id: string;
  title: string;
  logo: string;
  darkCircle?: boolean;
  status: string;
  platform: string;
  role: string;
  description: string;
  contributions: string[];
}

const CLIENT_PROJECTS: ClientProject[] = [
  {
    id: "opt-client",
    title: "#1 Optimise Personal Training (OPT)",
    logo: optLogo,
    darkCircle: true,
    status: "Pre-Launch / UAT",
    platform: "iOS · Android · Cloud API",
    role: "End-to-End Mobile & Backend Engineer",
    description:
      "Built from start to finish: a cross-platform client mobile app paired with a cloud backend for a Hong Kong personal training studio.",
    contributions: [
      "Architected and developed the mobile app and cloud API from scratch",
      "Delivered client progress tracking, media handling, and offline-friendly sync",
      "Managed multi-environment setup, UAT coordination, and operational documentation",
    ],
  },
  {
    id: "vibewise",
    title: "#2 VibeWise",
    logo: vibewiseLogo,
    status: "Pre-Launch / UAT",
    platform: "iOS · Android · Web",
    role: "Full-Stack & Mobile Engineer",
    description:
      "Joined an existing social platform to drive cross-platform mobile and web feature delivery through pre-launch UAT.",
    contributions: [
      "Shipped new mobile & web product features, UI reskins, and onboarding flows",
      "Improved media handling, background workflows, and cross-platform parity",
      "Resolved responsive layout issues and supported pre-launch release readiness",
    ],
  },
  {
    id: "marzoni",
    title: "#3 Marzoni",
    logo: marzoniLogo,
    status: "Production",
    platform: "Web Platform & APIs",
    role: "Full-Stack Engineer",
    description:
      "Contributed ongoing feature development, reporting, and production support for an established retail inventory platform.",
    contributions: [
      "Built inventory movement and audit history tracking across web and sync flows",
      "Developed dynamic reporting, bulk exports, and accounting data integrations",
      "Led client demos, UAT fixes, and ongoing production application support",
    ],
  },
];

function ClientProjectCard({ proj }: { proj: ClientProject }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const control = useAnimation();

  useEffect(() => {
    if (isInView) {
      control.start("visible");
    }
  }, [isInView, control]);

  return (
    <div ref={ref} id={proj.id}>
      <motion.article
        className="case-study-panel client-project-card"
        variants={cardVariants}
        initial="hidden"
        animate={control}
      >
        <div className="case-study-panel-header">
          <span className="case-study-badge">{proj.status}</span>
          <span className="case-study-platform">{proj.platform}</span>
        </div>
        <div className="case-study-panel-body">
          <div className="client-card-head">
            <div>
              <h3 className="client-card-title">{proj.title}</h3>
              <p className="client-card-role">{proj.role}</p>
            </div>
            {proj.darkCircle ? (
              <div className="client-card-logo-circle">
                <img
                  src={proj.logo}
                  alt={proj.title}
                  className="client-card-logo-circle-img"
                />
              </div>
            ) : (
              <img
                src={proj.logo}
                alt={proj.title}
                className="client-card-logo"
              />
            )}
          </div>
          <p className="case-study-meta">{proj.description}</p>
          <p className="case-study-list-title">Key Contributions</p>
          <ul className="case-study-list">
            {proj.contributions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </motion.article>
    </div>
  );
}

export default function ProjectFeaturedWork() {
  return (
    <div className="client-projects-grid">
      {CLIENT_PROJECTS.map((proj) => (
        <ClientProjectCard key={proj.id} proj={proj} />
      ))}
    </div>
  );
}
