import {
  Page,
  Text,
  View,
  Link,
  StyleSheet,
} from "@react-pdf/renderer";

/**
 * Modern Minimal Template
 *
 * Characteristics:
 * - Visual Identity: High-end Swiss editorial minimalism, asymmetric left alignment, generous breathing room
 * - Palette: Rich Slate Ink (#0F172A), Muted Slate (#64748B), Single Accent (#334155 Charcoal Slate), Subtle Hairline (#E2E8F0)
 * - Typography: Helvetica with strong scale contrast (26pt display name vs 9.75pt tracked uppercase title)
 * - Section Headings: Editorial tracked uppercase label with right-extending hairline rule
 * - Experience & Projects: Curated case-study hierarchy with en-dash bullet points and generous line rhythm
 * - Skills: Refined text-first flowing layout with subtle typographic delimiters (no badge pills)
 * - ATS Safeguards: 100% standard semantic text flow, no graphics, no multi-column traps, selectable links
 */

const C = {
  ink: "#0F172A",
  inkMuted: "#64748B",
  accent: "#334155",
  hairline: "#E2E8F0",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 50,
    fontSize: 9,
    color: C.ink,
    fontFamily: "Helvetica",
    backgroundColor: C.bg,
    lineHeight: 1.5,
  },

  // header
  header: {
    marginBottom: 16,
  },
  name: {
    fontSize: 26,
    fontFamily: "Helvetica-Bold",
    letterSpacing: -0.6,
    color: C.ink,
    lineHeight: 1.12,
    marginBottom: 4,
  },
  title: {
    fontSize: 9.75,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    textTransform: "uppercase",
    letterSpacing: 2.2,
    lineHeight: 1.25,
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    fontSize: 8.75,
    color: C.inkMuted,
    lineHeight: 1.4,
  },
  contactItem: {
    marginRight: 8,
    marginBottom: 2,
  },
  contactSep: {
    color: C.hairline,
    marginRight: 8,
  },
  link: {
    color: C.ink,
    textDecoration: "none",
  },
  headerDivider: {
    marginTop: 12,
    height: 0.6,
    backgroundColor: C.hairline,
  },

  // sections
  section: {
    marginTop: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionHeaderText: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    textTransform: "uppercase",
    letterSpacing: 2.4,
  },
  sectionHeaderLine: {
    flex: 1,
    height: 0.5,
    backgroundColor: C.hairline,
    marginLeft: 14,
  },

  // summary
  summary: {
    fontSize: 9.15,
    lineHeight: 1.54,
    color: C.ink,
  },

  // experience
  expItem: {
    marginBottom: 12,
  },
  expRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1,
  },
  expRole: {
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  expPeriod: {
    fontSize: 8.75,
    color: C.inkMuted,
    fontFamily: "Helvetica-Oblique",
  },
  expRowSecondary: {
    fontSize: 9,
    color: C.inkMuted,
    marginBottom: 4,
  },
  expCompany: {
    fontFamily: "Helvetica-Bold",
    color: C.accent,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 2.5,
    paddingLeft: 2,
  },
  bulletDash: {
    width: 9,
    fontSize: 9,
    color: C.inkMuted,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.5,
    color: C.ink,
  },

  // education
  eduItem: {
    marginBottom: 8,
  },
  eduRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduDegree: {
    fontSize: 9.75,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  eduPeriod: {
    fontSize: 8.75,
    color: C.inkMuted,
    fontFamily: "Helvetica-Oblique",
  },
  eduSchoolLine: {
    fontSize: 9,
    color: C.accent,
    marginTop: 1,
  },
  eduDetails: {
    fontSize: 8.5,
    color: C.inkMuted,
    marginTop: 1.5,
  },

  // projects
  projItem: {
    marginBottom: 10,
  },
  projRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 2,
  },
  projTitleWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    flex: 1,
    paddingRight: 8,
  },
  projName: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
    marginRight: 6,
  },
  projTech: {
    fontSize: 8.5,
    color: C.inkMuted,
    fontFamily: "Helvetica-Oblique",
  },
  projDesc: {
    fontSize: 9,
    color: C.ink,
    lineHeight: 1.5,
  },
  projLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 2.5,
  },
  projLink: {
    fontSize: 8.5,
    color: C.accent,
    marginRight: 10,
    textDecoration: "none",
  },

  // skills
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.6,
  },
  skillText: {
    fontSize: 9,
    color: C.ink,
  },
  skillDot: {
    fontSize: 8.5,
    color: C.inkMuted,
    marginHorizontal: 5,
  },

  // certifications
  certItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 5,
  },
  certName: {
    fontSize: 9.25,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  certMeta: {
    fontSize: 8.75,
    color: C.inkMuted,
  },

  // two-col section (languages + interests)
  twoCol: {
    flexDirection: "row",
    gap: 24,
  },
  colHalf: {
    flex: 1,
  },
  metaFlowList: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.55,
  },
  metaFlowItem: {
    fontSize: 8.75,
    color: C.ink,
  },
  metaFlowDot: {
    fontSize: 8.5,
    color: C.inkMuted,
    marginHorizontal: 4,
  },

  // footer
  footer: {
    position: "absolute",
    bottom: 20,
    left: 50,
    right: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: C.inkMuted,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: C.hairline,
  },
});

function SectionHeader({ children }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{children}</Text>
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

function Bullet({ children }) {
  return (
    <View style={styles.bullet} wrap={false}>
      <Text style={styles.bulletDash}>–</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function ContactItem({ children, href }) {
  if (href) {
    return (
      <Link src={href} style={[styles.contactItem, styles.link]}>
        {children}
      </Link>
    );
  }
  return <Text style={styles.contactItem}>{children}</Text>;
}

function shortenUrl(url) {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

export function ModernMinimalTemplate({ user, version }) {
  const p = version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const displayEmail = basics.email?.trim() || user?.email || "";

  return (
    <Page size="A4" style={styles.page}>
      {/* Header: Editorial Left-Aligned */}
      <View style={styles.header}>
        <Text style={styles.name}>{displayName}</Text>
        {basics.title ? <Text style={styles.title}>{basics.title}</Text> : null}

        <View style={styles.contactRow}>
          {displayEmail ? (
            <>
              <ContactItem href={`mailto:${displayEmail}`}>
                {displayEmail}
              </ContactItem>
              {(basics.phone || basics.location || (basics.links && basics.links.length > 0)) && (
                <Text style={styles.contactSep}>·</Text>
              )}
            </>
          ) : null}

          {basics.phone ? (
            <>
              <ContactItem>{basics.phone}</ContactItem>
              {(basics.location || (basics.links && basics.links.length > 0)) && (
                <Text style={styles.contactSep}>·</Text>
              )}
            </>
          ) : null}

          {basics.location ? (
            <>
              <ContactItem>{basics.location}</ContactItem>
              {basics.links && basics.links.length > 0 && (
                <Text style={styles.contactSep}>·</Text>
              )}
            </>
          ) : null}

          {(basics.links || []).map((l, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
              <ContactItem href={l.url}>
                {l.label || shortenUrl(l.url || "")}
              </ContactItem>
              {i < (basics.links.length - 1) && (
                <Text style={styles.contactSep}>·</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.headerDivider} />
      </View>

      {/* Summary */}
      {p.summary ? (
        <View style={styles.section}>
          <SectionHeader>Summary</SectionHeader>
          <Text style={styles.summary}>{p.summary}</Text>
        </View>
      ) : null}

      {/* Experience */}
      {p.experience?.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader>Experience</SectionHeader>
          {p.experience.map((exp, i) => (
            <View key={i} style={styles.expItem} wrap={false}>
              <View style={styles.expRowPrimary}>
                <Text style={styles.expRole}>{exp.role || "Role"}</Text>
                {exp.period ? (
                  <Text style={styles.expPeriod}>{exp.period}</Text>
                ) : null}
              </View>
              {(exp.company || exp.location) && (
                <Text style={styles.expRowSecondary}>
                  {exp.company ? (
                    <Text style={styles.expCompany}>{exp.company}</Text>
                  ) : ""}
                  {exp.company && exp.location ? "  ·  " : ""}
                  {exp.location || ""}
                </Text>
              )}
              {(exp.bullets || []).map((b, j) => (
                <Bullet key={j}>{b}</Bullet>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      {/* Projects */}
      {p.projects?.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader>Projects</SectionHeader>
          {p.projects.map((proj, i) => {
            const description = proj.description || proj.summary || "";
            return (
              <View key={i} style={styles.projItem} wrap={false}>
                <View style={styles.projRowPrimary}>
                  <View style={styles.projTitleWrap}>
                    <Text style={styles.projName}>{proj.name}</Text>
                    {proj.tech?.length ? (
                      <Text style={styles.projTech}>— {proj.tech.join(" · ")}</Text>
                    ) : null}
                  </View>
                </View>
                {description ? (
                  <Text style={styles.projDesc}>{description}</Text>
                ) : null}
                {(proj.bullets || []).map((b, j) => (
                  <Bullet key={j}>{b}</Bullet>
                ))}
                {proj.links?.length ? (
                  <View style={styles.projLinks}>
                    {proj.links.map((l, j) => (
                      <Link key={j} src={l.url} style={styles.projLink}>
                        {l.label || shortenUrl(l.url || "")}
                      </Link>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {/* Education */}
      {p.education?.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader>Education</SectionHeader>
          {p.education.map((edu, i) => (
            <View key={i} style={styles.eduItem} wrap={false}>
              <View style={styles.eduRowPrimary}>
                <Text style={styles.eduDegree}>{edu.degree}</Text>
                {edu.period ? (
                  <Text style={styles.eduPeriod}>{edu.period}</Text>
                ) : null}
              </View>
              <Text style={styles.eduSchoolLine}>
                {edu.school}
                {edu.location ? ` · ${edu.location}` : ""}
              </Text>
              {edu.details ? (
                <Text style={styles.eduDetails}>{edu.details}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {/* Skills: Text-first flowing list */}
      {p.skills?.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader>Skills</SectionHeader>
          <View style={styles.skillsContainer}>
            {p.skills.map((s, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.skillText}>{s}</Text>
                {i < p.skills.length - 1 && (
                  <Text style={styles.skillDot}>·</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Certifications */}
      {p.certifications?.length > 0 ? (
        <View style={styles.section}>
          <SectionHeader>Certifications</SectionHeader>
          {p.certifications.map((c, i) => (
            <View key={i} style={styles.certItem} wrap={false}>
              <Text>
                <Text style={styles.certName}>{c.name}</Text>
                {c.issuer ? (
                  <Text style={styles.certMeta}> · {c.issuer}</Text>
                ) : ""}
              </Text>
              {c.year ? <Text style={styles.certMeta}>{c.year}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      {/* Languages + Interests two-column */}
      {(p.languages?.length > 0 || p.interests?.length > 0) && (
        <View style={[styles.section, styles.twoCol]}>
          {p.languages?.length > 0 && (
            <View style={styles.colHalf}>
              <SectionHeader>Languages</SectionHeader>
              <View style={styles.metaFlowList}>
                {p.languages.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.metaFlowItem}>{l}</Text>
                    {i < p.languages.length - 1 && (
                      <Text style={styles.metaFlowDot}>·</Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
          {p.interests?.length > 0 && (
            <View style={styles.colHalf}>
              <SectionHeader>Interests</SectionHeader>
              <View style={styles.metaFlowList}>
                {p.interests.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.metaFlowItem}>{l}</Text>
                    {i < p.interests.length - 1 && (
                      <Text style={styles.metaFlowDot}>·</Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* Fixed Footer */}
      <View style={styles.footer} fixed>
        <Text>{displayName}</Text>
        <Text
          render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          }
        />
      </View>
    </Page>
  );
}

export default ModernMinimalTemplate;
