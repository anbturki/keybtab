import Image, { type StaticImageData } from "next/image";
import gameDark from "./screens/game-dark.webp";
import gameLight from "./screens/game-light.webp";
import lessonDark from "./screens/lesson-dark.webp";
import lessonLight from "./screens/lesson-light.webp";
import styles from "./screens.module.css";

interface ScreenProps {
  light: StaticImageData;
  dark: StaticImageData;
  alt: string;
  caption: string;
}

function Screen({ light, dark, alt, caption }: ScreenProps) {
  return (
    <figure>
      <Image src={light} alt={alt} className={styles.light} />
      <Image src={dark} alt={alt} className={styles.dark} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function Screens() {
  return (
    <div className={styles.screens}>
      <Screen
        light={lessonLight}
        dark={lessonDark}
        alt="A lesson: a line of Arabic letters, and under it a keyboard with two hands. The next key and the finger for it are lit."
        caption="A lesson in Arabic, the way it starts out."
      />
      <Screen
        light={gameLight}
        dark={gameDark}
        alt="A game: balloons with Arabic letters rise over the page."
        caption="A game with English menus: type the letter before its balloon gets away."
      />
    </div>
  );
}
