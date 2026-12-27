import { CopyButton } from "~/components/copy-button";
import styles from "./command.module.css";

export function Command({ text }: { text: string }) {
  return (
    <div className={styles.command}>
      <code>{text}</code>
      <CopyButton text={text} className={styles.copy} />
    </div>
  );
}
