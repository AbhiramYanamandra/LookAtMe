import Link from "next/link";
import { profile } from "@/content/profile";
import "@/styles/experience.css";

export function Education() {
  const { institution, degree, major, period, highlight, courseworkLabel, coursework } = profile.education;
  // "89 HD": the mark is set large, the grade sits with its label.
  const [mark, grade] = highlight.value.split(" ");
  return (
    <div className="al-edu">
      <div className="al-edu-copy">
        <p className="al-lede al-hd">{institution}</p>
        <p className="al-body">{degree}, {major}</p>
        <p className="al-small">{period}</p>
        <p className="al-edu-mark">
          <span className="al-hd">{mark}</span>
          <span className="al-body">
            {grade}, {highlight.label.toLowerCase()}
            <Link href={highlight.href}>{highlight.detail}</Link>
          </span>
        </p>
      </div>
      <div>
        <p className="al-small">{courseworkLabel}</p>
        <ul>
          {coursework.map((course) => (
            <li key={course.code}>
              <span className="al-small">{course.code}</span>
              <span className="al-body">{course.title}</span>
              <span className="al-small al-edu-grade">{course.mark} {course.grade}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
