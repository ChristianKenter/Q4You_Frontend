import styles from "../../pages/CreatePage.module.css";

const steps = [
  "Video request submitted",
  "Question and options generated",
  "Voiceover generated",
  "Background image found",
  "Sounds and music loaded",
  "Video rendered"
];

export default function GenerationProgress({ completedSteps = 0 }) {
  const completed = Math.min(steps.length, completedSteps + 1);

  return (
    <div className={styles.progress}>
      <h2>Generating video</h2>
      <p>{completed} of {steps.length} steps completed</p>
      <progress value={completed} max={steps.length} />
      <ul>
        {steps.map((step, index) => (
          <li key={step} className={index < completed ? styles.done : styles.pending}>
            {index < completed ? "✓" : "○"} {step}
          </li>
        ))}
      </ul>
    </div>
  );
}
