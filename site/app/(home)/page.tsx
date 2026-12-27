import type { Metadata } from "next";
import Link from "next/link";
import { CURRICULUM } from "@/lib/lessons/curriculum";
import { Command } from "~/components/home/command";
import { Practice } from "~/components/home/practice";
import { Screens } from "~/components/home/screens";
import { SetupBuilder } from "~/components/home/setup-builder";
import { LIVE_COPY, repositoryUrl } from "~/lib/shared";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Keybtab: learn to touch type in Arabic" },
};

const LESSON_COUNT = CURRICULUM.reduce(
  (count, stage) => count + stage.lessons.length,
  0,
);

export default function HomePage() {
  return (
    <main className={styles.home}>
      <Practice>
        <div>
          <h1 className={styles.title}>
            Learn to type Arabic without looking at the keys
          </h1>
          <p className={styles.lead}>
            Keybtab is an open source typing course that runs in the browser.
            Each colour is a finger. Put your hands on the keyboard and type the
            word.
          </p>
          <Command text="npx @aliturki/keybtab" />
          <p className={styles.note}>
            Opens the whole course on your computer. Needs Node.js 22 or newer.
          </p>
        </div>
      </Practice>

      <section className={styles.section}>
        <h2>{LESSON_COUNT} lessons, one new key at a time</h2>
        <p>
          Two drawn hands show the finger for every letter. Reviews, balloon
          games and speed tests come between the lessons. Menus can be in Arabic
          or English.
        </p>
        <Screens />
        <ol className={styles.stages}>
          {CURRICULUM.map((stage) => (
            <li key={stage.id}>
              <span>{stage.title.en}</span>
              <span lang="ar" dir="rtl">
                {stage.title.ar}
              </span>
              <span>{stage.lessons.length}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.band}>
        <div className={styles.section}>
          <h2>Set up your own copy</h2>
          <p>
            For a school, a class or yourself. Run{" "}
            <code>npx @aliturki/keybtab setup</code> and answer its questions,
            or choose here and copy the command. Every other setting is in the{" "}
            <Link href="/docs/configuration">configuration page</Link>.
          </p>
          <SetupBuilder />
        </div>
      </section>

      <section className={styles.section}>
        <h2>Before you start</h2>
        <div className={styles.columns}>
          <div>
            <h3>What it needs</h3>
            <ul>
              <li>Node.js 22 or newer, to run the command.</li>
              <li>
                A computer with a real keyboard. Arabic does not have to be set
                up on it, or printed on the keys.
              </li>
              <li>
                Any static file host, a Cloudflare account or Docker, if you
                want to put a copy online.
              </li>
            </ul>
          </div>
          <div>
            <h3>What it does not do</h3>
            <ul>
              <li>
                It teaches one layout: Arabic 101, the usual one on Windows. The
                Mac layout differs in places.
              </li>
              <li>
                Progress stays in the browser it was made in. There are no
                accounts, and nothing moves it to another computer.
              </li>
              <li>A teacher cannot see how a class is doing.</li>
              <li>Phones can open it, but the lessons need a real keyboard.</li>
            </ul>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div>
          <h2>Read it, change it</h2>
          <p>
            The code is under the Apache 2.0 licence. A copy with the default
            settings runs at{" "}
            <a href={LIVE_COPY}>{LIVE_COPY.replace("https://", "")}</a>.
          </p>
        </div>
        <ul>
          <li>
            <Link href="/docs">Documentation</Link>
          </li>
          <li>
            <Link href="/docs/development">Work on the code</Link>
          </li>
          <li>
            <a href={repositoryUrl}>Source on GitHub</a>
          </li>
          <li>
            <a href={`${repositoryUrl}/issues`}>Report a problem</a>
          </li>
        </ul>
      </footer>
    </main>
  );
}
