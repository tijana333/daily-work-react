import { levels } from "../../utils/entries";
import "./Intensity.css";

export default function Intensity({ level }) {
  return (
    <span className="intensity" data-level={level}>
      <span className="intensity-bars" aria-hidden="true">
        {levels.map((name, index) => (
          <span key={name} className={index < level ? "filled" : ""} />
        ))}
      </span>
      <span className="level-name">{levels[level - 1]}</span>
      <span className="sr-only">Level {level} of 5</span>
    </span>
  );
}
