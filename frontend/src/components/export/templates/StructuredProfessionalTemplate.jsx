import {
  Page,
  Text,
  View,
  Link,
  StyleSheet,
} from "@react-pdf/renderer";

/**
 * Structured Professional Template
 *
 * Characteristics:
 * - Visual Identity: Executive corporate leadership, authoritative serif typography, formal structural bands
 * - Palette: Executive Charcoal (#18181B), Slate Metadata (#52525B), Single Accent (#881337 Deep Crimson Burgundy), Section Band (#F4F4F5), Hairline (#D4D4D8)
 * - Typography: Native PDF Times-Roman / Times-Bold / Times-Italic for undeniable executive presence
 * - Header: Formal centered executive composition with dual-rule grounding divider
 * - Section Headings: Full-width subtle neutral shaded bands with solid crimson left indicator
 * - Experience & Projects: Two-tier corporate hierarchy with distinct role, company, and date positioning
 * - Skills & Meta: Structured, scannable presentation framed by authoritative typography
 * - Page Balance: Formal 42pt margins with natural multi-page pagination
 */

const C = {
  ink: "#18181B",
  inkMuted: "#52525B",
  accent: "#881337",
  bandBg: "#F4F4F5",
  hairline: "#D4D4D8",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 42,
    paddingHorizontal: 44,
    fontSize: 9.25,
    color: C.ink,
    fontFamily: "Times-Roman",
    backgroundColor: C.bg,
    lineHeight: 1.44,
  },

  // header
  header: {
    marginBottom: 12,
    alignItems: "center",
  },
  name: {
    fontSize: 24,
    fontFamily: "Times-Bold",
    letterSpacing: 0.5,
    color: C.ink,
    lineHeight: 1.15,
    textAlign: "center",
    marginBottom: 3,
  },
  title: {
    fontSize: 10.5,
    fontFamily: "Times-Italic",
    color: C.accent,
    letterSpacing: 0.3,
    lineHeight: 1.25,
    textAlign: "center",
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    fontSize: 8.75,
    color: C.inkMuted,
    marginTop: 2,
  },
  contactItem: {
    marginHorizontal: 4,
    marginBottom: 2,
  },
  contactSep: {
    color: C.accent,
    marginHorizontal: 4,
    fontSize: 7.5,
  },
  link: {
    color: C.accent,
    textDecoration: "none",
  },
  headerDoubleRule: {
    width: "100%",
    marginTop: 10,
  },
  rulePrimary: {
    height: 1.2,
    backgroundColor: C.accent,
  },
  ruleSecondary: {
    height: 0.5,
    backgroundColor: C.hairline,
    marginTop: 2,
  },

  // sections
  section: {
    marginTop: 11,
  },
  sectionBand: {
    backgroundColor: C.bandBg,
    paddingVertical: 3.5,
    paddingHorizontal: 8,
    borderRadius: 2,
    borderLeftWidth: 3.5,
    borderLeftColor: C.accent,
    marginBottom: 6,
  },
  sectionBandText: {
    fontSize: 9,
    fontFamily: "Times-Bold",
    color: C.accent,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },

  // summary
  summary: {
    fontSize: 9.25,
    lineHeight: 1.48,
    color: C.ink,
  },

  // experience
  expItem: {
    marginBottom: 10,
  },
  expRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1,
  },
  expRole: {
    fontSize: 10.25,
    fontFamily: "Times-Bold",
    color: C.ink,
  },
  expPeriod: {
    fontSize: 9,
    fontFamily: "Times-Italic",
    color: C.inkMuted,
  },
  expRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3.5,
  },
  expCompany: {
    fontSize: 9.5,
    fontFamily: "Times-Bold",
    color: C.accent,
  },
  expLocation: {
    fontSize: 9,
    fontFamily: "Times-Roman",
    color: C.inkMuted,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 2.5,
    paddingLeft: 4,
  },
  bulletMark: {
    width: 10,
    fontSize: 9,
    color: C.accent,
  },
  bulletText: {
    flex: 1,
    fontSize: 9.15,
    lineHeight: 1.44,
    color: C.ink,
  },

  // education
  eduItem: {
    marginBottom: 6,
  },
  eduRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduDegree: {
    fontSize: 10,
    fontFamily: "Times-Bold",
    color: C.ink,
  },
  eduPeriod: {
    fontSize: 9,
    fontFamily: "Times-Italic",
    color: C.inkMuted,
  },
  eduRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduSchool: {
    fontSize: 9.25,
    fontFamily: "Times-Bold",
    color: C.accent,
  },
  eduLocation: {
    fontSize: 9,
    fontFamily: "Times-Roman",
    color: C.inkMuted,
  },
  eduDetails: {
    fontSize: 8.75,
    fontFamily: "Times-Italic",
    color: C.inkMuted,
    marginTop: 1,
  },

  // projects
  projItem: {
    marginBottom: 8,
  },
  projRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1.5,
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
    fontFamily: "Times-Bold",
    color: C.ink,
    marginRight: 6,
  },
  projTech: {
    fontSize: 8.75,
    fontFamily: "Times-Italic",
    color: C.accent,
  },
  projDesc: {
    fontSize: 9.15,
    lineHeight: 1.44,
    color: C.ink,
  },
  projLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 2,
  },
  projLink: {
    fontSize: 8.5,
    color: C.accent,
    marginRight: 10,
    textDecoration: "none",
  },

  // skills
  skillsFlow: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.55,
  },
  skillText: {
    fontSize: 9.15,
    color: C.ink,
  },
  skillSep: {
    fontSize: 8,
    color: C.accent,
    marginHorizontal: 5,
  },

  // certifications
  certItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 4,
  },
  certName: {
    fontSize: 9.5,
    fontFamily: "Times-Bold",
    color: C.ink,
  },
  certMeta: {
    fontSize: 9,
    fontFamily: "Times-Italic",
    color: C.inkMuted,
  },

  // two-col section (languages + interests)
  twoCol: {
    flexDirection: "row",
    gap: 20,
  },
  colHalf: {
    flex: 1,
  },
  flowList: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.5,
  },
  flowItem: {
    fontSize: 9,
    color: C.ink,
  },
  flowDot: {
    fontSize: 8,
    color: C.accent,
    marginHorizontal: 4,
  },

  // footer
  footer: {
    position: "absolute",
    bottom: 18,
    left: 44,
    right: 44,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    fontFamily: "Times-Roman",
    color: C.inkMuted,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: C.hairline,
  },
});

function SectionBand({ children }) {
  return (
    <View style={styles.sectionBand}>
      <Text style={styles.sectionBandText}>{children}</Text>
    </View>
  );
}

function Bullet({ children }) {
  return (
    <View style={styles.bullet} wrap={false}>
      <Text style={styles.bulletMark}>•</Text>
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

export function StructuredProfessionalTemplate({ user, version }) {
  const p = version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const displayEmail = basics.email?.trim() || user?.email || "";

  return (
    <Page size="A4" style={styles.page}>
      {/* Header: Authoritative Centered Executive */}
      <View style={styles.header}>
        <Text style={styles.name}>{displayName}</Text>
        {basics.title ? (
          <Text style={styles.title}>{basics.title}</Text>
        ) : null}

        <View style={styles.contactRow}>
          {displayEmail ? (
            <>
              <ContactItem href={`mailto:${displayEmail}`}>
                {displayEmail}
              </ContactItem>
              {(basics.phone || basics.location || (basics.links && basics.links.length > 0)) && (
                <Text style={styles.contactSep}>•</Text>
              )}
            </>
          ) : null}

          {basics.phone ? (
            <>
              <ContactItem>{basics.phone}</ContactItem>
              {(basics.location || (basics.links && basics.links.length > 0)) && (
                <Text style={styles.contactSep}>•</Text>
              )}
            </>
          ) : null}

          {basics.location ? (
            <>
              <ContactItem>{basics.location}</ContactItem>
              {basics.links && basics.links.length > 0 && (
                <Text style={styles.contactSep}>•</Text>
              )}
            </>
          ) : null}

          {(basics.links || []).map((l, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
              <ContactItem href={l.url}>
                {l.label || shortenUrl(l.url || "")}
              </ContactItem>
              {i < (basics.links.length - 1) && (
                <Text style={styles.contactSep}>•</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.headerDoubleRule}>
          <View style={styles.rulePrimary} />
          <View style={styles.ruleSecondary} />
        </View>
      </View>

      {/* Summary */}
      {p.summary ? (
        <View style={styles.section}>
          <SectionBand>Executive Summary</SectionBand>
          <Text style={styles.summary}>{p.summary}</Text>
        </View>
      ) : null}

      {/* Experience */}
      {p.experience?.length > 0 ? (
        <View style={styles.section}>
          <SectionBand>Professional Experience</SectionBand>
          {p.experience.map((exp, i) => (
            <View key={i} style={styles.expItem} wrap={false}>
              <View style={styles.expRowPrimary}>
                <Text style={styles.expRole}>{exp.role || "Role"}</Text>
                {exp.period ? (
                  <Text style={styles.expPeriod}>{exp.period}</Text>
                ) : null}
              </View>
              {(exp.company || exp.location) && (
                <View style={styles.expRowSecondary}>
                  <Text style={styles.expCompany}>{exp.company || ""}</Text>
                  <Text style={styles.expLocation}>{exp.location || ""}</Text>
                </View>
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
          <SectionBand>Key Projects & Initiatives</SectionBand>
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
          <SectionBand>Education</SectionBand>
          {p.education.map((edu, i) => (
            <View key={i} style={styles.eduItem} wrap={false}>
              <View style={styles.eduRowPrimary}>
                <Text style={styles.eduDegree}>{edu.degree}</Text>
                {edu.period ? (
                  <Text style={styles.eduPeriod}>{edu.period}</Text>
                ) : null}
              </View>
              <View style={styles.eduRowSecondary}>
                <Text style={styles.eduSchool}>{edu.school}</Text>
                {edu.location ? (
                  <Text style={styles.eduLocation}>{edu.location}</Text>
                ) : null}
              </View>
              {edu.details ? (
                <Text style={styles.eduDetails}>{edu.details}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {/* Skills */}
      {p.skills?.length > 0 ? (
        <View style={styles.section}>
          <SectionBand>Core Competencies & Expertise</SectionBand>
          <View style={styles.skillsFlow}>
            {p.skills.map((s, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.skillText}>{s}</Text>
                {i < p.skills.length - 1 && (
                  <Text style={styles.skillSep}>•</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Certifications */}
      {p.certifications?.length > 0 ? (
        <View style={styles.section}>
          <SectionBand>Certifications & Credentials</SectionBand>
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
              <SectionBand>Languages</SectionBand>
              <View style={styles.flowList}>
                {p.languages.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.flowItem}>{l}</Text>
                    {i < p.languages.length - 1 && (
                      <Text style={styles.flowDot}>•</Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
          {p.interests?.length > 0 && (
            <View style={styles.colHalf}>
              <SectionBand>Interests</SectionBand>
              <View style={styles.flowList}>
                {p.interests.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.flowItem}>{l}</Text>
                    {i < p.interests.length - 1 && (
                      <Text style={styles.flowDot}>•</Text>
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

export default StructuredProfessionalTemplate;
