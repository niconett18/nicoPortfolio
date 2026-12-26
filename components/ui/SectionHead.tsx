import Stretch from "../motion/Stretch";

type SectionHeadProps = {
  title: string;
  lead?: string;
  /** Standalone pages render the title as the page's h1. */
  level?: "h1" | "h2";
};

export default function SectionHead({ title, lead, level = "h2" }: SectionHeadProps) {
  const Heading = level;
  return (
    <div className="sec-head">
      <Heading className="sec-title">
        <Stretch text={title} on={level === "h1" ? "load" : "scroll"} />
      </Heading>
      {lead && <p className="sec-lead">{lead}</p>}
    </div>
  );
}
