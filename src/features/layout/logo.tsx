import styles from "./logo.module.css";

export default function Logo() {
  return (
    <svg
      className={styles.logo}
      viewBox="0 0 72 40"
      width="72"
      height="40"
      role="img"
      aria-label="Jasur Shukurov"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Both inside edges follow the same diagonal through the mark. */}
      <g transform="matrix(1 0 -.35 1 14 0)">
        <path d="M2 0H36L26 10V30L16 40H5L0 35V23H10V30H16V10H2Z" />
        <path d="M29 11 40 0H58V10H39V15H53L58 20V31L49 40H20L30 30H48V25H34L29 20Z" />
      </g>
    </svg>
  );
}
