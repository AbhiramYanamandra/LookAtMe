"use client";

import { useSyncExternalStore } from "react";
import "@/styles/praxis.css";

const subscribe = () => () => {};
const canSpeak = () => "speechSynthesis" in window;
const noSpeech = () => false;

function say() {
  const word = new SpeechSynthesisUtterance("praxis");
  word.lang = "en-GB";
  word.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(word);
}

const Hi = ({ children }) => <span className="al-praxis-hi">{children}</span>;

/** The word, and how the owner works. Both sides render; CSS shows one. */
export function Praxis() {
  const speech = useSyncExternalStore(subscribe, canSpeak, noSpeech);

  return (
    <section className="al-praxis" id="praxis" data-magnet="" aria-labelledby="praxis-word">
      <div className="al-praxis-grid">
        <div className="al-praxis-word">
          <div className="al-praxis-title">
            <h2 id="praxis-word" className="al-hd">
              praxis
            </h2>
            {speech && (
              <button type="button" onClick={say} aria-label="Hear it: praxis said aloud">
                Hear it
              </button>
            )}
          </div>
          <p className="al-praxis-origin">
            /ˈprak-sɪs/ <i>noun</i>, plural praxes. From Greek prâxis, “action, doing”.
          </p>
          <ol>
            <li>Practice, as distinct from theory. Knowledge put to use.</li>
            <li>An accepted way of doing something.</li>
          </ol>
          <p className="al-praxis-example al-serif">
            Learning how a CAN bus works by writing the firmware for a race car.
          </p>
        </div>
        <div className="al-praxis-creed">
          <p className="al-praxis-line al-hd">
            I start with the <Hi>problem</Hi> and pick the <Hi>tools</Hi> to fit it.
          </p>
          <p className="al-praxis-more al-hd" data-only="software">
            I like software that gets out of the way.{" "}
            <span>
              Interfaces that feel natural. Models worth questioning. Systems that hold up when
              nobody is watching. Different kinds of problems, and a curiosity that keeps pulling me
              into the next one.
            </span>
          </p>
          <p className="al-praxis-more al-hd" data-only="hardware">
            I like hardware because it can’t be hand-waved.{" "}
            <span>
              Timing has to close. The board has to boot. The display has to keep up with the car.
              There’s something satisfying about taking an idea all the way into something you can
              hold.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
