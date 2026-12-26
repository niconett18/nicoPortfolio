import { education, experience } from "../../lib/profile";
import SectionHead from "../ui/SectionHead";

export default function ExperienceSection() {
  return (
    <section id="experience" className="section experience" data-tone="light">
      <div className="container">
        <SectionHead title="Experience" />

        <ol className="ledger">
          {experience.map((job) => (
            <li key={job.role} className="ledger-row">
              <p className="job-period">{job.period}</p>
              <div className="job">
                <h3 className="job-role">{job.role}</h3>
                <p className="job-org">{job.org}</p>
                <ul className="job-notes">
                  {job.bullets.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          <li className="ledger-row">
            <p className="job-period">{education.period}</p>
            <div className="job">
              <h3 className="job-role">{education.degree}</h3>
              <p className="job-org">{education.school}</p>
              <p className="job-notes">{education.detail}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
