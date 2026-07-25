import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export function TailoredSkills({ skills = [] }) {
  if (!skills.length) return null;

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle className="text-base">Tailored Skills</CardTitle>
          <CardDescription className="mt-1">
            Reordered and optimized to match the JD
          </CardDescription>
        </div>
        <Badge tone="accent">{skills.length} skills</Badge>
      </CardHeader>

      <div className="flex flex-wrap gap-1.5">
        {skills.map((skill, i) => (
          <span
            key={i}
            className="inline-flex items-center h-7 px-3 rounded-full bg-[var(--accent-soft)] text-[var(--accent-strong)] text-[12px] font-semibold transition-transform hover:-translate-y-px"
          >
            {skill}
          </span>
        ))}
      </div>
    </Card>
  );
}
