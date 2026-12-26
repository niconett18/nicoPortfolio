import { about, skillGroups } from "../../lib/profile";
import SectionHead from "../ui/SectionHead";
import { TechIcon } from "../ui/TechIcon";

/** On the home page the tools sit next to the work that uses them, so only /about lists them. */
export default function AboutSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section
      id="about"
      className={`section about${standalone ? " section--page" : ""}`}
      data-tone="light"
    >
      <div className="container">
        <div className="about-top">
          <SectionHead title={about.headline} level={standalone ? "h1" : "h2"} />
          <div className="about-copy">
            <p className="about-lead">{about.lead}</p>
            <p>{about.body}</p>
          </div>
        </div>

        {standalone && (
          <>
            <h2 className="sub-title">What I build with</h2>
            <dl className="ledger">
              {skillGroups.map((group) => (
                <div key={group.label} className="ledger-row">
                  <dt>{group.label}</dt>
                  <dd>
                    <ul className="skills">
                      {group.items.map((name) => (
                        <li key={name}>
                          <TechIcon name={name} className="skill-icon" />
                          {name}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </section>
  );
}
