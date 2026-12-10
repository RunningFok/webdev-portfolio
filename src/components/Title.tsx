import { motion } from "framer-motion";
import AdrianRunner from "./AdrianRunner";
import "./title.scss";

const titleNameVariants = {
  hidden: { opacity: 0, y: "-100%" },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      mass: 0.4,
      damping: 6,
      delay: 0.15,
      duration: 0.3,
    },
  },
};

const titleRoleVariants = {
  hidden: { opacity: 0, y: -50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 80,
      mass: 0.4,
      damping: 8,
      delay: 0.35,
      duration: 0.3,
    },
  },
};

const AdrianMan = () => (
  <img
    src="/AdrianMan.svg"
    alt="AdrianMan"
    width={200}
    height={200}
    id="adrianman-pic"
    style={{ objectFit: "contain" }}
    draggable={false}
  />
);

export default function Title() {
  return (
    <div className="container" id="home">
      <div>
        <div id="profile-pic-container">
          <AdrianRunner avatar={<AdrianMan />} />
        </div>
      </div>

      <motion.div
        variants={titleNameVariants}
        initial={"hidden"}
        animate={"visible"}
      >
        <h1 id="name">adrian fok</h1>
      </motion.div>
      <motion.h2
        id="job"
        variants={titleRoleVariants}
        initial={"hidden"}
        animate={"visible"}
      >
        Software Engineer
      </motion.h2>
    </div>
  );
}
