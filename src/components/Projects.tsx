import { useEffect, useRef } from "react";

import { motion, useAnimation, useInView, Variants } from "framer-motion";
import ProjectFeaturedWork from "./ProjectFeaturedWork";
// import ProjectChewout from "./ProjectChewout";
import ProjectGoodKick from "./ProjectGoodKick";
import ProjectWordle from "./ProjectWordle";
import ProjectKohiStore from "./ProjectKohiStore";
import "./projects.scss";

const projectsTitleVariants: Variants = {
  hidden: { opacity: 0, x: "-100%" },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      mass: 0.4,
      damping: 10,
      when: "beforeChildren",
      delay: 0.3,
      duration: 0.5,
    },
  },
};

function AnimatedGroupHeading({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  const headingRef = useRef(null);
  const headingInView = useInView(headingRef, { once: true });
  const headingControl = useAnimation();

  useEffect(() => {
    if (headingInView) {
      headingControl.start("visible");
    }
  }, [headingInView, headingControl]);

  return (
    <div ref={headingRef}>
      <motion.h2
        className={className}
        initial="hidden"
        animate={headingControl}
        variants={projectsTitleVariants}
      >
        {children}
      </motion.h2>
    </div>
  );
}

export default function Projects() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const animationControl = useAnimation();

  useEffect(() => {
    if (isInView) {
      animationControl.start("visible");
    }
  }, [isInView]);

  return (
    <div className="container" id="projects">
      <motion.h1
        ref={ref}
        id="projects-title"
        initial={"hidden"}
        animate={animationControl}
        variants={projectsTitleVariants}
      >
        Projects
      </motion.h1>
      <AnimatedGroupHeading className="projects-group-heading">
        Client &amp; Freelance Work
      </AnimatedGroupHeading>
      <ProjectFeaturedWork />
      <AnimatedGroupHeading className="projects-group-heading projects-group-heading--personal">
        Personal Projects &mdash; Live Demos
      </AnimatedGroupHeading>
      <ProjectKohiStore />
      <ProjectWordle />
      <ProjectGoodKick />
      {/* <ProjectChewout /> */}
    </div>
  );
}
