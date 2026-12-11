import {
  Page,
  Text,
  View,
  Link,
  StyleSheet,
} from "@react-pdf/renderer";

/**
 * Technical Modern Template
 *
 * Characteristics:
 * - Visual Identity: Modern software engineering culture, technical precision, product-company aesthetics
 * - Palette: Jet Black (#020617), Muted Slate (#4B5563), Single Accent (#0F766E Modern Engineering Teal), Hairline (#E2E8F0)
 * - Section Headings: Crisp vertical teal accent bar + bold uppercase title + full-width rule
 * - Header: Prominent engineering identity with clean contact row and textual links with arrows (↗)
 * - Projects & Experience: Standout tech stack bracket hierarchy [ React · Node.js ] and micro-square bullet points
 * - Skills: Scannable technical competence stream
 * - Page Balance: Balanced engineering margins (42pt) and natural multi-page flow
 */

const C = {
  ink: "#020617",
  inkMuted: "#4B5563",
  accent: "#0F766E",
  hairline: "#E2E8F0",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 42,
    paddingHorizontal: 44,
    fontSize: 9.15,
    color: C.ink,
    fontFamily: "Helvetica",
    backgroundColor: C.bg,
    lineHeight: 1.42,
  },

  // header
  header: {
    marginBottom: 12,
  },
  name: {
    fontSize: 23,
    fontFamily: "Helvetica-Bold",
    letterSpacing: -0.5,
    color: C.ink,
    lineHeight: 1.15,
    marginBottom: 3,
  },
  title: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    letterSpacing: 0.6,
    lineHeight: 1.25,
    marginBottom: 6,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    fontSize: 8.75,
    color: C.inkMuted,
    marginTop: 2,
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
    color: C.accent,
    textDecoration: "none",
  },
  headerDivider: {
    marginTop: 8,
    height: 0.75,
    backgroundColor: C.hairline,
  },

  // sections
  section: {
    marginTop: 11,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 7,
  },
  sectionAccentBar: {
    width: 3.5,
    height: 10,
    backgroundColor: C.accent,
    borderRadius: 1,
    marginRight: 6,
  },
  sectionHeaderText: {
    fontSize: 8.75,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  sectionHeaderLine: {
    flex: 1,
    height: 0.6,
    backgroundColor: C.hairline,
    marginLeft: 8,
  },

  // summary
  summary: {
    fontSize: 9.15,
    lineHeight: 1.45,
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
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  expPeriod: {
    fontSize: 8.75,
    color: C.inkMuted,
    fontFamily: "Helvetica",
  },
  expRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3.5,
  },
  expCompany: {
    fontSize: 9.25,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
  },
  expLocation: {
    fontSize: 8.75,
    color: C.inkMuted,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 2.5,
    paddingLeft: 2,
  },
  bulletSquare: {
    width: 3,
    height: 3,
    borderRadius: 0.5,
    backgroundColor: C.accent,
    marginRight: 7,
    marginTop: 5,
  },
  bulletText: {
    flex: 1,
    fontSize: 9,
    lineHeight: 1.42,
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
    fontSize: 9.75,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  eduPeriod: {
    fontSize: 8.75,
    color: C.inkMuted,
  },
  eduRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduSchool: {
    fontSize: 9,
    color: C.accent,
    fontFamily: "Helvetica-Bold",
  },
  eduLocation: {
    fontSize: 8.75,
    color: C.inkMuted,
  },
  eduDetails: {
    fontSize: 8.5,
    color: C.inkMuted,
    marginTop: 1,
  },

  // projects (engineering showcase)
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
    fontFamily: "Helvetica-Bold",
    color: C.ink,
    marginRight: 6,
  },
  projTechStack: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
  },
  projDesc: {
    fontSize: 9,
    lineHeight: 1.42,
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
  skillsStream: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.55,
  },
  skillItem: {
    fontSize: 9,
    color: C.ink,
  },
  skillSep: {
    fontSize: 8,
    color: C.accent,
    marginHorizontal: 4.5,
  },

  // certifications
  certItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 4,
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
    gap: 20,
  },
  colHalf: {
    flex: 1,
  },
  metaList: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.5,
  },
  metaItem: {
    fontSize: 8.75,
    color: C.ink,
  },
  metaDot: {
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
    color: C.inkMuted,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: C.hairline,
  },
});

function SectionHeader({ children }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionAccentBar} />
      <Text style={styles.sectionHeaderText}>{children}</Text>
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

function Bullet({ children }) {
  return (
    <View style={styles.bullet} wrap={false}>
      <View style={styles.bulletSquare} />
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

export function TechnicalModernTemplate({ user, version }) {
  const p = version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const displayEmail = basics.email?.trim() || user?.email || "";

  return (
    <Page size="A4" style={styles.page}>
      {/* Header: Developer Identity */}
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
                <Text style={styles.contactSep}>/</Text>
              )}
            </>
          ) : null}

          {basics.phone ? (
            <>
              <ContactItem>{basics.phone}</ContactItem>
              {(basics.location || (basics.links && basics.links.length > 0)) && (
                <Text style={styles.contactSep}>/</Text>
              )}
            </>
          ) : null}

          {basics.location ? (
            <>
              <ContactItem>{basics.location}</ContactItem>
              {basics.links && basics.links.length > 0 && (
                <Text style={styles.contactSep}>/</Text>
              )}
            </>
          ) : null}

          {(basics.links || []).map((l, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
              <ContactItem href={l.url}>
                {l.label || shortenUrl(l.url || "")}
              </ContactItem>
              {i < (basics.links.length - 1) && (
                <Text style={styles.contactSep}>/</Text>
              )}
            </View>
          ))}
        </View>

        <View style={styles.headerDivider} />
      </View>

      {/* Summary */}
      {p.summary ? (
        <View style={styles.section}>
          <SectionHeader>Technical Summary</SectionHeader>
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
                <View style={styles.expRowSecondary}>
                  <Text style={styles.expCompany}>{exp.company || ""}</Text>
                  <Text style={styles.expLocation}>{exp.location ? `// ${exp.location}` : ""}</Text>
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
          <SectionHeader>Technical Projects</SectionHeader>
          {p.projects.map((proj, i) => {
            const description = proj.description || proj.summary || "";
            return (
              <View key={i} style={styles.projItem} wrap={false}>
                <View style={styles.projRowPrimary}>
                  <View style={styles.projTitleWrap}>
                    <Text style={styles.projName}>{proj.name}</Text>
                    {proj.tech?.length ? (
                      <Text style={styles.projTechStack}>[ {proj.tech.join(" · ")} ]</Text>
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
              <View style={styles.eduRowSecondary}>
                <Text style={styles.eduSchool}>{edu.school}</Text>
                {edu.location ? (
                  <Text style={styles.eduLocation}>// {edu.location}</Text>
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
          <SectionHeader>Technical Skills</SectionHeader>
          <View style={styles.skillsStream}>
            {p.skills.map((s, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.skillItem}>{s}</Text>
                {i < p.skills.length - 1 && (
                  <Text style={styles.skillSep}>//</Text>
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
                  <Text style={styles.certMeta}> // {c.issuer}</Text>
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
              <View style={styles.metaList}>
                {p.languages.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.metaItem}>{l}</Text>
                    {i < p.languages.length - 1 && (
                      <Text style={styles.metaDot}>//</Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
          {p.interests?.length > 0 && (
            <View style={styles.colHalf}>
              <SectionHeader>Interests</SectionHeader>
              <View style={styles.metaList}>
                {p.interests.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.metaItem}>{l}</Text>
                    {i < p.interests.length - 1 && (
                      <Text style={styles.metaDot}>//</Text>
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

export default TechnicalModernTemplate;
