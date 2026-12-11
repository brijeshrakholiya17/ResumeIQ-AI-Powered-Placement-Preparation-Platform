import {
  Page,
  Text,
  View,
  Link,
  StyleSheet,
} from "@react-pdf/renderer";

/**
 * Compact Professional Template
 *
 * Characteristics:
 * - Visual Identity: Management consulting & corporate efficiency, high information density without readability collapse
 * - Palette: Rich Onyx (#09090B), Slate Metadata (#475569), Single Accent (#1E40AF Corporate Royal Navy), Crisp Hairline (#CBD5E1)
 * - Typography: Compact Helvetica with tight line heights and high-contrast bold weights
 * - Header: Two-column split composition with left-aligned branding and right-aligned contact metadata
 * - Section Headings: Compact uppercase steel blue headings with solid bottom accent border
 * - Experience & Projects: Maximized horizontal layout with paired Role-Company and right-aligned metadata
 * - Skills: Dense inline bullet stream preserving vertical page area
 * - Page Balance: Tight 32pt padding, optimized for 1-page efficiency and natural multi-page pagination
 */

const C = {
  ink: "#09090B",
  inkMuted: "#475569",
  accent: "#1E40AF",
  hairline: "#CBD5E1",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 32,
    paddingBottom: 32,
    paddingHorizontal: 36,
    fontSize: 8.75,
    color: C.ink,
    fontFamily: "Helvetica",
    backgroundColor: C.bg,
    lineHeight: 1.34,
  },

  // header
  header: {
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flex: 1,
    paddingRight: 12,
  },
  headerRight: {
    alignItems: "flex-end",
  },
  name: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    letterSpacing: -0.4,
    color: C.ink,
    lineHeight: 1.1,
    marginBottom: 2,
  },
  title: {
    fontSize: 9.5,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    letterSpacing: 0.2,
    lineHeight: 1.2,
  },
  contactItemRight: {
    fontSize: 8.25,
    color: C.inkMuted,
    lineHeight: 1.35,
    textAlign: "right",
  },
  contactLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    marginTop: 1,
  },
  link: {
    fontSize: 8.25,
    color: C.accent,
    textDecoration: "none",
  },
  headerDivider: {
    marginTop: 6,
    height: 1.4,
    backgroundColor: C.accent,
  },

  // sections
  section: {
    marginTop: 8,
  },
  sectionHeading: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    borderBottomWidth: 1.2,
    borderBottomColor: C.accent,
    paddingBottom: 1.5,
    marginBottom: 5,
  },

  // summary
  summary: {
    fontSize: 8.75,
    lineHeight: 1.36,
    color: C.ink,
  },

  // experience
  expItem: {
    marginBottom: 7,
  },
  expRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 0.5,
  },
  expRole: {
    fontSize: 9.75,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  expPeriod: {
    fontSize: 8.25,
    fontFamily: "Helvetica-Bold",
    color: C.inkMuted,
  },
  expRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3,
  },
  expCompany: {
    fontSize: 8.75,
    fontFamily: "Helvetica-Bold",
    color: C.accent,
  },
  expLocation: {
    fontSize: 8.25,
    color: C.inkMuted,
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 2,
    paddingLeft: 2,
  },
  bulletDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: C.accent,
    marginRight: 6,
    marginTop: 4.5,
  },
  bulletText: {
    flex: 1,
    fontSize: 8.5,
    lineHeight: 1.33,
    color: C.ink,
  },

  // education
  eduItem: {
    marginBottom: 5,
  },
  eduRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduDegree: {
    fontSize: 9.25,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  eduPeriod: {
    fontSize: 8.25,
    color: C.inkMuted,
    fontFamily: "Helvetica-Bold",
  },
  eduRowSecondary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  eduSchool: {
    fontSize: 8.75,
    color: C.accent,
  },
  eduLocation: {
    fontSize: 8.25,
    color: C.inkMuted,
  },
  eduDetails: {
    fontSize: 8.25,
    color: C.inkMuted,
    marginTop: 1,
  },

  // projects
  projItem: {
    marginBottom: 6,
  },
  projRowPrimary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 1,
  },
  projTitleWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    flex: 1,
    paddingRight: 8,
  },
  projName: {
    fontSize: 9.25,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
    marginRight: 6,
  },
  projTech: {
    fontSize: 8.25,
    color: C.accent,
  },
  projDesc: {
    fontSize: 8.5,
    lineHeight: 1.33,
    color: C.ink,
  },
  projLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 1.5,
  },
  projLink: {
    fontSize: 8,
    color: C.accent,
    marginRight: 8,
    textDecoration: "none",
  },

  // skills
  skillsStream: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.45,
  },
  skillItem: {
    fontSize: 8.5,
    color: C.ink,
  },
  skillSep: {
    fontSize: 8,
    color: C.inkMuted,
    marginHorizontal: 4,
  },

  // certifications
  certItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3.5,
  },
  certName: {
    fontSize: 8.75,
    fontFamily: "Helvetica-Bold",
    color: C.ink,
  },
  certMeta: {
    fontSize: 8.25,
    color: C.inkMuted,
  },

  // two-col section (languages + interests)
  twoCol: {
    flexDirection: "row",
    gap: 16,
  },
  colHalf: {
    flex: 1,
  },
  denseList: {
    flexDirection: "row",
    flexWrap: "wrap",
    lineHeight: 1.4,
  },
  denseItem: {
    fontSize: 8.5,
    color: C.ink,
  },
  denseDot: {
    fontSize: 8,
    color: C.inkMuted,
    marginHorizontal: 3.5,
  },

  // footer
  footer: {
    position: "absolute",
    bottom: 14,
    left: 36,
    right: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.75,
    color: C.inkMuted,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: C.hairline,
  },
});

function Bullet({ children }) {
  return (
    <View style={styles.bullet} wrap={false}>
      <View style={styles.bulletDot} />
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function shortenUrl(url) {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

export function CompactProfessionalTemplate({ user, version }) {
  const p = version?.parsedSections || {};
  const basics = p.basics || {};

  const displayName = basics.name?.trim() || user?.fullName || user?.name || "Your Name";
  const displayEmail = basics.email?.trim() || user?.email || "";

  return (
    <Page size="A4" style={styles.page}>
      {/* Header: Split-column layout */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.name}>{displayName}</Text>
            {basics.title ? (
              <Text style={styles.title}>{basics.title}</Text>
            ) : null}
          </View>

          <View style={styles.headerRight}>
            {displayEmail ? (
              <Link src={`mailto:${displayEmail}`} style={[styles.contactItemRight, styles.link]}>
                {displayEmail}
              </Link>
            ) : null}
            {basics.phone ? (
              <Text style={styles.contactItemRight}>{basics.phone}</Text>
            ) : null}
            {basics.location ? (
              <Text style={styles.contactItemRight}>{basics.location}</Text>
            ) : null}

            {basics.links?.length > 0 && (
              <View style={styles.contactLinksRow}>
                {basics.links.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Link src={l.url} style={styles.link}>
                      {l.label || shortenUrl(l.url || "")}
                    </Link>
                    {i < (basics.links.length - 1) && (
                      <Text style={[styles.contactItemRight, { marginHorizontal: 4 }]}>|</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View style={styles.headerDivider} />
      </View>

      {/* Summary */}
      {p.summary ? (
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Summary</Text>
          <Text style={styles.summary}>{p.summary}</Text>
        </View>
      ) : null}

      {/* Experience */}
      {p.experience?.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Experience</Text>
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
          <Text style={styles.sectionHeading}>Projects</Text>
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
          <Text style={styles.sectionHeading}>Education</Text>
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
          <Text style={styles.sectionHeading}>Skills</Text>
          <View style={styles.skillsStream}>
            {p.skills.map((s, i) => (
              <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.skillItem}>{s}</Text>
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
          <Text style={styles.sectionHeading}>Certifications</Text>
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
              <Text style={styles.sectionHeading}>Languages</Text>
              <View style={styles.denseList}>
                {p.languages.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.denseItem}>{l}</Text>
                    {i < p.languages.length - 1 && (
                      <Text style={styles.denseDot}>•</Text>
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
          {p.interests?.length > 0 && (
            <View style={styles.colHalf}>
              <Text style={styles.sectionHeading}>Interests</Text>
              <View style={styles.denseList}>
                {p.interests.map((l, i) => (
                  <View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.denseItem}>{l}</Text>
                    {i < p.interests.length - 1 && (
                      <Text style={styles.denseDot}>•</Text>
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

export default CompactProfessionalTemplate;
