import "./about.scss";
import "./ProgramIcons";
import ClientLogos from "./ClientLogos";
import { useEffect, useRef } from "react";
// import { useInView } from "react-intersection-observer";

import { motion, useAnimation, useInView, Variants } from "framer-motion";

import {
  Typescript,
  Javascript,
  Python,
  GO,
  React,
  NodeJS,
  Github,
  Vite,
  Nextjs,
  Remix,
  Hydrogen,
  Firebase,
  MySQL,
  MongoDB,
  GraphQL,
  Tailwind,
  Sass,
  Solidity,
  GoogleCloud,
  PostgreSQL,
  Prisma,
  Vercel,
  Netlify,
  Shopify,
  Stripe,
  FramerMotion,
  HTML,
  CSS,
  PHP,
  Laravel,
  Docker,
  Postman,
  Vue,
  AWS,
  Flutter,
  Expo,
  Supabase
} from "./ProgramIcons";

const aboutVariants: Variants = {
  hidden: {
    x: "50vw",
    // y: 0,
    opacity: 0,
    width: "0%",
  },
  visible: {
    x: "0vw",
    // y: 75,
    opacity: 1,
    width: "85vw",
    transition: {
      type: "all",
      bounce: 0.4,
      duration: 1,
    },
  },
};

const contentVariants: Variants = {
  hidden: {
    opacity: 0,
    x: "50vw",
    // width: "0%",
  },
  visible: {
    opacity: 1,
    x: "0vw",
    // y: 75,
    // width: "85vw",
    transition: {
      type: "all",
      bounce: 0.4,
      duration: 1,
      delay: 0.2,
    },
  },
};

const techVariants: Variants = {
  hidden: {
    x: "50vw",
    // y: 0,
    opacity: 0,
    width: "0%",
  },
  visible: {
    x: "0vw",
    // y: 75,
    opacity: 1,
    width: "85vw",
    transition: {
      type: "all",
      bounce: 0.4,
      duration: 1,
      delay: 0.4,
    },
  },
};

export default function About() {
  const programList = [
    <AWS />,
    <Flutter />,
    <Expo />,
    <Supabase />,
    <PostgreSQL />,
    <Vue />,
    <Stripe />,
    <GoogleCloud />,
    <Postman />,
    <Docker />,
    <Github />,
    <Vercel />,
    <Netlify />,
    <Typescript />,
    <Javascript />,
    <GO />,
    <PHP />,
    <Python />,
    <Solidity />,
    <HTML />,
    <CSS />,
    <Sass />,
    <Tailwind />,
    <FramerMotion />,
    <React />,
    <Vite />,
    <Nextjs />,
    <Remix />,
    <Hydrogen />,
    <NodeJS />,
    <Laravel />,
    <MySQL />,
    <MongoDB />,
    <Firebase />,
    <GraphQL />,
    <Prisma />,
    <Shopify />,

  ];
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const animationControl = useAnimation();
  const contentControl = useAnimation();
  const techControl = useAnimation();

  useEffect(() => {
    if (isInView) {
      animationControl.start("visible");
      contentControl.start("visible");
      techControl.start("visible");
    }
  }, [isInView]);

  return (
    <div className="container" id="about">
      <motion.div
        ref={ref}
        variants={aboutVariants}
        initial={"hidden"}
        animate={animationControl}
      >
        <h1 id="hello">Hello</h1>
      </motion.div>
      <motion.p
        id="description"
        variants={contentVariants}
        initial={"hidden"}
        animate={contentControl}
      >
        I am a Software Engineer based in Hong Kong with 3+ years of hands-on experience shipping production web and cross-platform mobile applications (React, Next.js, React Native / Expo, Flutter, Node.js, Laravel).
        I have delivered software for government, insurance, F&amp;B, and luxury retail clients — including HKSAR C&amp;SD, McDonald's, FWD MAX, Chanel, Hula, and Marzoni — and hold both AWS Certified Solutions Architect and Developer – Associate certifications.
        <br />
        <br/>
        Having transitioned from competing and coaching in combat sports professionally for over 10 years, 
        I bring discipline, calm execution under tight deadlines, and strong client-facing communication into every project.
        <br />
        <br />
        Fluent in English, Cantonese, and Mandarin, I enjoy owning features end-to-end — from clean UI and mobile UX to APIs, cloud deployments, and production support.
      </motion.p>
      <motion.div
        className="clients-section"
        variants={techVariants}
        initial={"hidden"}
        animate={techControl}
        transition={{
          type: "all",
          bounce: 0.4,
          duration: 1,
        }}
      >
        <h1 id="client-title">Clients &amp; Brands</h1>
        <ClientLogos />
      </motion.div>
            <motion.div
        className="programs"
        variants={techVariants}
        initial={"hidden"}
        animate={techControl}
        transition={{
          type: "all",
          bounce: 0.4,
          duration: 1,
        }}
      >
        <h1 id="program-title">Techs Used </h1>
        <div className="program-list">{programList}</div>
        <div className="program-list">{programList}</div>
      </motion.div>
    </div>
  );
}
